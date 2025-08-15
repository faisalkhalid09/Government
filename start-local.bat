@echo off
echo Starting MAC Government Contracting Website locally...
echo.
echo Website will be available at: http://localhost:8000
echo Admin panel will be available at: http://localhost:8000/admin.php
echo.
echo Press Ctrl+C to stop the server
echo.
php -S localhost:8000 -t .
