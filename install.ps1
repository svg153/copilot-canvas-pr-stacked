<#
.SYNOPSIS
    Instala la extensión PR Stacked (canvas) en la app de GitHub Copilot.
.DESCRIPTION
    Copia extensions/pr-stacked/ a <COPILOT_HOME>\extensions\pr-stacked.
.PARAMETER CopilotHome
    Ruta de COPILOT_HOME. Por defecto $env:COPILOT_HOME o ~/.copilot.
.PARAMETER Force
    Sobrescribe sin preguntar.
#>
[CmdletBinding()]
param(
  [string]$CopilotHome = $(if ($env:COPILOT_HOME) { $env:COPILOT_HOME } else { Join-Path $HOME ".copilot" }),
  [switch]$Force
)

$ErrorActionPreference = "Stop"
$extSource = Join-Path $PSScriptRoot "extensions\pr-stacked"
if (-not (Test-Path $extSource)) { throw "No se encuentra $extSource" }

$extTarget = Join-Path $CopilotHome "extensions\pr-stacked"
if (Test-Path $extTarget) {
  if (-not $Force) {
    $answer = Read-Host "Ya existe una instalación. ¿Sobrescribir? (s/N)"
    if ($answer -notmatch '^[sSyY]') { Write-Host "Cancelado."; exit 0 }
  }
  Remove-Item -Recurse -Force $extTarget
}

New-Item -ItemType Directory -Force (Split-Path $extTarget) | Out-Null
Copy-Item -Recurse $extSource $extTarget

# Instala las dependencias del canvas (@github/copilot-sdk) en la copia instalada.
if (Get-Command npm.cmd -ErrorAction SilentlyContinue) {
  Push-Location $extTarget
  & npm.cmd install --omit=dev
  Pop-Location
} else {
  Write-Warning "npm no disponible: ejecuta manualmente 'npm install --omit=dev' en $extTarget"
}

Write-Host "Canvas -> $extTarget"
Write-Host "Recarga las extensiones en la app de Copilot (o reiníciala)."