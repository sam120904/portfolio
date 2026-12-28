param(
    [switch]$Pair,
    [string]$Digest
)
$ErrorActionPreference = 'Stop'
$name = 'PortfolioStudio.portfolio-nu-three-31.mcp.v1'
$provider = [Security.Cryptography.CngProvider]::MicrosoftSoftwareKeyStorageProvider
$key = $null
$signer = $null
try {
    if ([Security.Cryptography.CngKey]::Exists($name, $provider)) {
        $key = [Security.Cryptography.CngKey]::Open($name, $provider)
    } elseif ($Pair) {
        $options = [Security.Cryptography.CngKeyCreationParameters]::new()
        $options.Provider = $provider
        $options.KeyUsage = [Security.Cryptography.CngKeyUsages]::Signing
        $options.ExportPolicy = [Security.Cryptography.CngExportPolicies]::None
        $key = [Security.Cryptography.CngKey]::Create([Security.Cryptography.CngAlgorithm]::ECDsaP256, $name, $options)
    } else {
        exit 0
    }
    if ($key.IsMachineKey -or $key.ExportPolicy -ne 0 -or $key.Algorithm.Algorithm -ne 'ECDSA_P256') {
        throw 'Unexpected Windows key policy.'
    }
    if ($Pair) {
        # The Windows public blob contains an 8-byte header and two 32-byte coordinates.
        $public = $key.Export([Security.Cryptography.CngKeyBlobFormat]::EccPublicBlob)
        if ($public.Length -ne 72) { throw 'Unexpected public key format.' }
        $code = [Convert]::ToBase64String($public, 8, 64).TrimEnd('=').Replace('+','-').Replace('/','_')
        Write-Output "Public pairing code for Portfolio Studio > Assistant:"
        Write-Output $code
    } else {
        $bytes = [Convert]::FromBase64String($Digest)
        if ($bytes.Length -ne 32) { throw 'Invalid digest.' }
        $signer = [Security.Cryptography.ECDsaCng]::new($key)
        [Convert]::ToBase64String($signer.SignHash($bytes))
    }
} finally {
    if ($null -ne $signer) { $signer.Dispose() }
    if ($null -ne $key) { $key.Dispose() }
}
