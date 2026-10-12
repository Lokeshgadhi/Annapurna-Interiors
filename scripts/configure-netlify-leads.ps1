[CmdletBinding()]
param(
    [string]$AppsScriptUrl
)

$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$statePath = Join-Path $projectRoot '.netlify\state.json'

if (-not (Test-Path -LiteralPath $statePath -PathType Leaf)) {
    throw 'This project is not linked to a Netlify site.'
}

if ([string]::IsNullOrWhiteSpace($AppsScriptUrl)) {
    $AppsScriptUrl = Read-Host 'Paste the Google Apps Script Web App URL ending in /exec'
}

$AppsScriptUrl = $AppsScriptUrl.Trim()
if ($AppsScriptUrl -match '\((https://script\.google\.com/macros/s/[A-Za-z0-9_\\-]+/exec)\)$') {
    $AppsScriptUrl = $Matches[1]
}
$AppsScriptUrl = $AppsScriptUrl.Replace('\_', '_')

if ($AppsScriptUrl -notmatch '^https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec$') {
    throw 'AppsScriptUrl must be a Google Apps Script Web App URL ending in /exec.'
}

Push-Location -LiteralPath $projectRoot
try {
    & npx.cmd --yes netlify-cli@latest env:set GOOGLE_APPS_SCRIPT_URL $AppsScriptUrl --force
    if ($LASTEXITCODE -ne 0) { throw 'Could not set GOOGLE_APPS_SCRIPT_URL.' }

    & npm.cmd run build
    if ($LASTEXITCODE -ne 0) { throw 'The production build failed.' }

    & npx.cmd --yes netlify-cli@latest deploy --prod --dir=dist
    if ($LASTEXITCODE -ne 0) { throw 'The production deployment failed.' }
}
finally {
    Pop-Location
}
