@echo off
echo UVS Image Sorting Script
echo ========================
echo.

echo This script will sort all images in the scraped_images folder by set code.
echo.

set /p choice="Do you want to run a dry-run first to see what would be done? (y/n): "

if /i "%choice%"=="y" (
    echo.
    echo Running dry-run analysis...
    node sort_images_by_set.js --dry-run
    echo.
    set /p proceed="Do you want to proceed with the actual sorting? (y/n): "
    if /i "%proceed%"=="y" (
        echo.
        echo Starting actual sorting process...
        node sort_images_by_set.js
    ) else (
        echo Sorting cancelled.
    )
) else (
    echo.
    echo Starting sorting process...
    node sort_images_by_set.js
)

echo.
echo Press any key to exit...
pause >nul








