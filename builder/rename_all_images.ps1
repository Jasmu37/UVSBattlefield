$ScriptDir = $PSScriptRoot
$FinalImagesDir = Join-Path $ScriptDir "final_images"
$RenameScript = Join-Path $ScriptDir "rename_images.ps1"

if (-not (Test-Path $FinalImagesDir)) {
    Write-Host "Error: final_images directory not found!" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path $RenameScript)) {
    Write-Host "Error: rename_images.ps1 script not found!" -ForegroundColor Red
    exit 1
}

Write-Host "=== BATCH RENAME ALL IMAGES ===" -ForegroundColor Green
Write-Host "Processing all set folders in: $FinalImagesDir" -ForegroundColor Cyan
Write-Host ""

$SetFolders = Get-ChildItem $FinalImagesDir -Directory | Sort-Object Name

if ($SetFolders.Count -eq 0) {
    Write-Host "No set folders found in final_images directory!" -ForegroundColor Yellow
    exit 0
}

Write-Host "Found $($SetFolders.Count) set folders to process" -ForegroundColor Green
Write-Host ""

$TotalFolders = $SetFolders.Count
$ProcessedFolders = 0
$SuccessfulFolders = 0
$FailedFolders = 0

foreach ($SetFolder in $SetFolders) {
    $ProcessedFolders++
    $SetName = $SetFolder.Name
    
    Write-Host "Processing folder $ProcessedFolders/$TotalFolders : $SetName" -ForegroundColor Yellow
    
    try {
        & $RenameScript -SetFolder $SetName | Out-Null
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  SUCCESS: $SetName" -ForegroundColor Green
            $SuccessfulFolders++
        }
        else {
            Write-Host "  FAILED: $SetName (Exit code: $LASTEXITCODE)" -ForegroundColor Red
            $FailedFolders++
        }
    }
    catch {
        Write-Host "  ERROR: $SetName - $($_.Exception.Message)" -ForegroundColor Red
        $FailedFolders++
    }
}

Write-Host ""
Write-Host "=== BATCH RENAMING COMPLETE ===" -ForegroundColor Green
Write-Host "Total set folders: $TotalFolders" -ForegroundColor White
Write-Host "Successfully processed: $SuccessfulFolders" -ForegroundColor Green
Write-Host "Failed: $FailedFolders" -ForegroundColor Red

if ($SuccessfulFolders -gt 0) {
    Write-Host ""
    Write-Host "SUCCESS! $SuccessfulFolders folders processed successfully!" -ForegroundColor Green
    Write-Host "All images now have database-compatible names" -ForegroundColor Cyan
}

if ($FailedFolders -gt 0) {
    Write-Host ""
    Write-Host "WARNING: $FailedFolders folders had issues" -ForegroundColor Yellow
}