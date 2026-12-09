$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$version = '3.9.9'
$toolsDir = Join-Path $PSScriptRoot '.maven'
$mavenDir = Join-Path $toolsDir "apache-maven-$version"
$mavenCommand = Join-Path $mavenDir 'bin/mvn.cmd'
if (-not (Test-Path -LiteralPath $mavenCommand)) {
    New-Item -ItemType Directory -Path $toolsDir -Force | Out-Null
    $archive = Join-Path $toolsDir 'maven.zip'
    $url = "https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/$version/apache-maven-$version-bin.zip"
    Write-Host "Downloading Apache Maven $version..."
    Invoke-WebRequest -Uri $url -OutFile $archive -UseBasicParsing
    $expected = (Invoke-WebRequest -Uri "$url.sha512" -UseBasicParsing).Content.Trim().Split()[0]
    $actual = (Get-FileHash -LiteralPath $archive -Algorithm SHA512).Hash
    if ($actual -ine $expected) { throw 'Maven download checksum verification failed.' }
    Expand-Archive -LiteralPath $archive -DestinationPath $toolsDir -Force
    Remove-Item -LiteralPath $archive
}
Push-Location $PSScriptRoot
try {
    & $mavenCommand @args
    $result = $LASTEXITCODE
} finally { Pop-Location }
exit $result
