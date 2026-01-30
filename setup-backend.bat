@echo off
echo Activating virtual environment...
call myvenv\Scripts\activate.bat

echo.
echo Installing Django dependencies...
cd backend
pip install -r requirements.txt

echo.
echo Setup complete! To run the server, use:
echo   python manage.py runserver
echo.
pause

