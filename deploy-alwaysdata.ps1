param(
  [string]$IdentityFile = (Join-Path $HOME '.ssh\taskpro_alwaysdata_deploy')
)

$ErrorActionPreference = 'Stop'

$Destination = 'taskpro@ssh-taskpro.alwaysdata.net'
$RemoteDirectory = '/home/taskpro/www/'
$FileNames = @(
  'index.html',
  'styles.css',
  'app.js',
  'manifest.json',
  'icon.svg',
  'taskpro-icon-192.png',
  'taskpro-icon-512.png',
  'sena-logo.png',
  'drone-directions.webp',
  'drone-reactions.webp',
  'PAGE-MASCOT-LICENSE.md',
  'HUMATION-LICENSE.md',
  'sw.js'
)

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

$RemoteTarget = "${Destination}:$RemoteDirectory"
& scp @SshOptions @LocalFiles $RemoteTarget
if ($LASTEXITCODE -ne 0) {
  throw "TaskPro upload failed (exit code $LASTEXITCODE)."
}

Write-Host 'TaskPro uploaded successfully to https://taskpro.alwaysdata.net/'
