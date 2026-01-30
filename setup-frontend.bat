@echo off
echo Cleaning npm cache...
call npm cache clean --force

echo.
echo Installing frontend dependencies...
cd frontend
npm install

echo.
echo Setup complete! To start Expo, use:
echo   npx expo start
echo.
pause

