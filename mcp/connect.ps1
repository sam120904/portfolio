# Windows DPAPI protects this one-hour grant for the current Windows user.
$ErrorActionPreference = 'Stop'
Import-Module "$PSHOME\Modules\Microsoft.PowerShell.Security\Microsoft.PowerShell.Security.psd1"
$folder = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'PortfolioStudio'
$file = Join-Path $folder 'portfolio-nu-three-31.key'
$key = Read-Host 'Paste the one-hour key from Portfolio Studio > Assistant, then press Enter' -AsSecureString
try {
    $credential = [System.Management.Automation.PSCredential]::new('portfolio', $key)
    if ($credential.GetNetworkCredential().Password -cnotmatch '^lab_[0-9a-f]{64}$') {
        throw 'Expected a Portfolio Studio key. Your previous key was left unchanged.'
    }
    [IO.Directory]::CreateDirectory($folder) | Out-Null
    [IO.File]::WriteAllText($file, (ConvertFrom-SecureString -SecureString $key))
    Write-Host 'Key saved for this Windows account. Ask Codex to list portfolio projects to verify access.'
} finally {
    $key.Dispose()
}
