@echo off
chcp 65001 > nul
echo Vercel 배포를 위해 이전 작업에서 생성된 이미지를 images 폴더로 복사합니다...
if not exist "images" mkdir images

copy "C:\Users\김민혁\.gemini\antigravity\brain\678c38d8-4fd1-4137-becf-8d609ffb8a7b\*.png" "images\"

echo 복사가 완료되었습니다! 이제 이 폴더(images 폴더 포함)를 Vercel에 배포하시면 이미지가 정상적으로 나옵니다.
pause
