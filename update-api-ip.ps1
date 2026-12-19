param([string]$InterfaceAlias)

$ErrorActionPreference = 'Stop'
$interfaces = [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces() | Where-Object {
    $_.OperationalStatus -eq 'Up' -and $_.NetworkInterfaceType -eq 'Ethernet' -and
    ($InterfaceAlias -or ($_.Name -notmatch '^(vEthernet|Virtual)' -and $_.Description -notmatch 'Virtual|Hyper-V|VPN'))
}
if ($InterfaceAlias) {
    $interfaces = @($interfaces | Where-Object { $_.Name -eq $InterfaceAlias })
} else {
    $interfaces = @($interfaces | Where-Object {
        @($_.GetIPProperties().GatewayAddresses | Where-Object {
            $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and $_.Address.ToString() -ne '0.0.0.0'
        }).Count -gt 0
    })
}
if ($interfaces.Count -ne 1) {
    throw 'Could not select one active Ethernet interface. Run again with -InterfaceAlias "Ethernet" using the adapter name.'
}
$addresses = @($interfaces[0].GetIPProperties().UnicastAddresses | Where-Object {
    $_.Address.AddressFamily -eq [System.Net.Sockets.AddressFamily]::InterNetwork -and
    -not $_.Address.ToString().StartsWith('169.254.')
})
if ($addresses.Count -ne 1) {
    throw 'The selected interface does not have exactly one usable IPv4 address. Configure .env manually.'
}
$ip = $addresses[0].Address.ToString()
$envPath = Join-Path $PSScriptRoot '.env'
$line = "EXPO_PUBLIC_API_URL=http://${ip}:3000"
$lines = if (Test-Path -LiteralPath $envPath) { @(Get-Content -LiteralPath $envPath -Encoding UTF8) } else { @() }
$updated = @()
$found = $false
foreach ($existing in $lines) {
    if ($existing -match '^\s*(?:export\s+)?EXPO_PUBLIC_API_URL\s*=') {
        if (-not $found) { $updated += $line; $found = $true }
    } else { $updated += $existing }
}
if (-not $found) { $updated += $line }
[System.IO.File]::WriteAllLines($envPath, [string[]]$updated, [System.Text.UTF8Encoding]::new($false))
Write-Host "Updated $envPath using $($interfaces[0].Name): $line"
Write-Host 'Restart Expo and reload the app. A variable set in the shell overrides .env.'
