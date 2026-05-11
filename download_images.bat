@echo off
chcp 65001 > nul
echo 이미지 폴더를 생성하고 이미지를 다운로드합니다...
if not exist "images" mkdir images

echo [1/4] 연구실 이미지 다운로드 중...
curl -s -L -o "images/about.jpg" "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=600&q=80"

echo [2/4] 협동로봇 이미지 다운로드 중...
curl -s -L -o "images/port1.jpg" "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80"

echo [3/4] 사족보행 로봇 이미지 다운로드 중...
curl -s -L -o "images/port2.jpg" "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80"

echo [4/4] 휴머노이드 로봇 이미지 다운로드 중...
curl -s -L -o "images/port3.jpg" "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=600&q=80"

echo 다운로드가 완료되었습니다! 이제 Vercel에 images 폴더를 함께 배포하세요.
pause
