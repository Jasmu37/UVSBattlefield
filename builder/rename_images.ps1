param(
    [Parameter(Mandatory=$true)]
    [string]$SetFolder
)

$FinalImagesDir = Join-Path $PSScriptRoot "final_images"
$TargetDir = Join-Path $FinalImagesDir $SetFolder

if (-not (Test-Path $TargetDir)) {
    Write-Host "Error: Directory does not exist: $TargetDir" -ForegroundColor Red
    Write-Host "Available set folders:" -ForegroundColor Yellow
    Get-ChildItem $FinalImagesDir -Directory | ForEach-Object { 
        Write-Host "  - $($_.Name)" -ForegroundColor Cyan 
    }
    exit 1
}

Write-Host "=== BATCH IMAGE RENAMER ===" -ForegroundColor Green
Write-Host "Target folder: $TargetDir" -ForegroundColor Cyan
Write-Host "Removing leading zeros from card numbers..." -ForegroundColor Yellow
Write-Host ""

$ImageFiles = Get-ChildItem $TargetDir -File -Filter "*.jpg"

if ($ImageFiles.Count -eq 0) {
    Write-Host "No .jpg files found in the target directory!" -ForegroundColor Yellow
    exit 0
}

Write-Host "Found $($ImageFiles.Count) image files to process" -ForegroundColor Green
Write-Host ""

$RenamedCount = 0
$SkippedCount = 0
$ErrorCount = 0

foreach ($File in $ImageFiles) {
    $OriginalName = $File.Name
    $OriginalPath = $File.FullName
    
    # Handle two patterns:
    # 1. Already has set code: tmnt01_001.jpg -> tmnt01_1.jpg
    # 2. Just number: 001.jpg -> tmnt01_1.jpg
    
    if ($OriginalName -match '^([^_]+)_(\d+)\.jpg$') {
        # Pattern: setcode_number.jpg
        $SetCode = $Matches[1]
        $CardNumber = $Matches[2]
        $NewCardNumber = [int]$CardNumber
        $NewName = "${SetCode}_${NewCardNumber}.jpg"
        $NewPath = Join-Path $TargetDir $NewName
        
        if ($OriginalName -eq $NewName) {
            Write-Host "Skipping: $OriginalName (already correct format)" -ForegroundColor Gray
            $SkippedCount++
        }
        elseif (Test-Path $NewPath) {
            Write-Host "Skipping: $OriginalName (target exists)" -ForegroundColor Yellow
            $SkippedCount++
        }
        else {
            try {
                Rename-Item $OriginalPath $NewPath -ErrorAction Stop
                Write-Host "Renamed: $OriginalName -> $NewName" -ForegroundColor Green
                $RenamedCount++
            }
            catch {
                Write-Host "Error renaming $OriginalName : $($_.Exception.Message)" -ForegroundColor Red
                $ErrorCount++
            }
        }
    }
    elseif ($OriginalName -match '^(\d+)\.jpg$') {
        # Pattern: number.jpg (add set code prefix)
        $CardNumber = $Matches[1]
        $NewCardNumber = [int]$CardNumber
        $NewName = "${SetFolder}_${NewCardNumber}.jpg"
        $NewPath = Join-Path $TargetDir $NewName
        
        if (Test-Path $NewPath) {
            Write-Host "Skipping: $OriginalName (target exists)" -ForegroundColor Yellow
            $SkippedCount++
        }
        else {
            try {
                Rename-Item $OriginalPath $NewPath -ErrorAction Stop
                Write-Host "Renamed: $OriginalName -> $NewName" -ForegroundColor Green
                $RenamedCount++
            }
            catch {
                Write-Host "Error renaming $OriginalName : $($_.Exception.Message)" -ForegroundColor Red
                $ErrorCount++
            }
        }
    }
    else {
        Write-Host "Skipping: $OriginalName (unrecognized pattern)" -ForegroundColor Yellow
        $SkippedCount++
    }
}

Write-Host ""
Write-Host "=== RENAMING COMPLETE ===" -ForegroundColor Green
Write-Host "Summary for folder: $SetFolder" -ForegroundColor Cyan
Write-Host "  Files renamed: $RenamedCount" -ForegroundColor Green
Write-Host "  Files skipped: $SkippedCount" -ForegroundColor Yellow
Write-Host "  Errors: $ErrorCount" -ForegroundColor Red
Write-Host "  Total files processed: $($ImageFiles.Count)" -ForegroundColor Cyan

if ($RenamedCount -gt 0) {
    Write-Host ""
    Write-Host "Successfully removed leading zeros from $RenamedCount image filenames!" -ForegroundColor Green
}

Write-Host ""
Write-Host "Sample files in directory after renaming:" -ForegroundColor Cyan
$AllFiles = Get-ChildItem $TargetDir -File -Filter "*.jpg"
$SampleFiles = $AllFiles | Select-Object -First 10

foreach ($SampleFile in $SampleFiles) {
    Write-Host "  $($SampleFile.Name)" -ForegroundColor White
}

if ($AllFiles.Count -gt 10) {
    $RemainingCount = $AllFiles.Count - 10
    Write-Host "  ... and $RemainingCount more files" -ForegroundColor Gray
}