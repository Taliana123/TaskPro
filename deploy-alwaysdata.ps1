param(
  [string]$IdentityFile = (Join-Path $HOME '.ssh\taskpro_alwaysdata_deploy'),
  [switch]$DeployPushBackend
)

$ErrorActionPreference = 'Stop'

$Destination = 'taskpro@ssh-taskpro.alwaysdata.net'
$RemoteDirectory = '/home/taskpro/www'
$RemoteDependencyDirectory = '/home/taskpro/taskpro-push-deps'
$FileNames = @(
  'index.html',
  'styles.css',
  'app.js',
  'manifest.json',
  'icon.svg',
  'taskpro-icon-192.png',
  'taskpro-icon-512.png',
  'taskpro-email-logo.png',
  'taskpro-share-qr.png',
  'sena-logo.png',
  'drone-directions.webp',
  'drone-reactions.webp',
  'study-robot.gif',
  'study-robot-focus.gif',
  'pomodoro-robot.gif',
  'task-completed.gif',
  'task-empty-mascot.png',
  'prettyjohn1-soft-499242.mp3',
  'PAGE-MASCOT-LICENSE.md',
  'HUMATION-LICENSE.md',
  'sw.js'
)
$PhpDirectories = @('api', 'scripts')
$PrivateFileNames = @('composer.json', 'composer.lock', 'schema-push.sql', 'schema-auth.sql')

if (-not (Test-Path -LiteralPath $IdentityFile -PathType Leaf)) {
  throw "SSH private key not found: $IdentityFile"
}

$LocalFiles = foreach ($Name in $FileNames) {
  $Path = Join-Path $PSScriptRoot $Name
  if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
    throw "Required TaskPro file not found: $Path"
  }
  $Path
}

$PhpLocalDirectories = @()
$PrivateFiles = @()
if ($DeployPushBackend) {
  foreach ($Name in $PhpDirectories) {
    $Path = Join-Path $PSScriptRoot $Name
    if (-not (Test-Path -LiteralPath $Path -PathType Container)) {
      throw "Required TaskPro backend directory not found: $Path"
    }
    $PhpLocalDirectories += $Path
  }
  foreach ($Name in $PrivateFileNames) {
    $Path = Join-Path $PSScriptRoot $Name
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
      throw "Required private backend file not found: $Path"
    }
    $PrivateFiles += $Path
  }
}

$SshOptions = @(
  '-i', $IdentityFile,
  '-o', 'IdentitiesOnly=yes',
  '-o', 'BatchMode=yes',
  '-o', 'StrictHostKeyChecking=accept-new'
)

& ssh @SshOptions $Destination "mkdir -p $RemoteDirectory"
if ($LASTEXITCODE -ne 0) {
  throw "Could not prepare the Alwaysdata directory (exit code $LASTEXITCODE)."
}

$RemoteTarget = "${Destination}:$RemoteDirectory/"
& scp @SshOptions @LocalFiles $RemoteTarget
if ($LASTEXITCODE -ne 0) {
  throw "TaskPro upload failed (exit code $LASTEXITCODE)."
}

if ($DeployPushBackend) {
  & ssh @SshOptions $Destination "mkdir -p $RemoteDependencyDirectory"
  if ($LASTEXITCODE -ne 0) {
    throw "Could not prepare the private dependency directory (exit code $LASTEXITCODE)."
  }
  $RemoteDependencyTarget = "${Destination}:$RemoteDependencyDirectory/"
  & scp @SshOptions @PrivateFiles $RemoteDependencyTarget
  if ($LASTEXITCODE -ne 0) {
    throw "Private backend files could not be uploaded to the dependency directory (exit code $LASTEXITCODE)."
  }
  & ssh @SshOptions $Destination "cd $RemoteDependencyDirectory && composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader && composer check-platform-reqs --no-interaction"
  if ($LASTEXITCODE -ne 0) {
    throw "Private push dependencies could not be installed (exit code $LASTEXITCODE)."
  }
  & scp -r @SshOptions @PhpLocalDirectories $RemoteTarget
  if ($LASTEXITCODE -ne 0) {
    throw "TaskPro PHP backend upload failed (exit code $LASTEXITCODE)."
  }
  & ssh @SshOptions $Destination "find $RemoteDirectory/api $RemoteDirectory/scripts -type f -name '*.php' -print0 | xargs -0 -n1 php -l && cd $RemoteDependencyDirectory && composer audit --no-interaction"
  if ($LASTEXITCODE -ne 0) {
    throw "Remote PHP or dependency validation failed (exit code $LASTEXITCODE)."
  }
  & ssh @SshOptions $Destination "cd $RemoteDirectory && php scripts/install-auth-schema.php"
  if ($LASTEXITCODE -ne 0) {
    throw "TaskPro account schema installation failed (exit code $LASTEXITCODE)."
  }
  Write-Host 'TaskPro static files and PHP push backend uploaded successfully.'
} else {
  Write-Host 'TaskPro static files uploaded successfully. PHP endpoints were not uploaded.'
}
Write-Host 'Site: https://taskpro.alwaysdata.net/'
