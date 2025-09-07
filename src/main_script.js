
const sliderWrapper = document.querySelector('.slider-wrapper');
const images = document.querySelectorAll('.slider-wrapper img');
const totalImages = images.length;

let currentIndex = 0;
const moveDistance = 8; // 每次移动的距离，单位为百分比
const intervalTime = 1; // 每20毫秒更新一次位置
const moveStep = 0.001; // 每次移动的步长

// 复制前面的图片以实现连续播放效果
function setupSlider() {
    for (let i = 0; i < totalImages; i++) {
        const clone = images[i].cloneNode(true);
        sliderWrapper.appendChild(clone);
    }
}

function route_page(){
  if (True){
    window.location.href = `/${route}`;
  }

}

document.addEventListener('mousemove', (event) => {
  const followElement = document.getElementsByClassName('background');
  const background = followElement[0];
  
  // Calculate target position
  const targetX = event.pageX - background.offsetWidth/2;
  const targetY = event.pageY - background.offsetHeight/2;
  
  // Get current position
  const currentX = parseFloat(background.style.left) || 0;
  const currentY = parseFloat(background.style.top) || 0;
  
  // Calculate new position with easing
  const easing = 0.05;
  const newX = currentX + (targetX - currentX) * easing;
  const newY = currentY + (targetY - currentY) * easing;
  
  // Apply new position
  background.style.left = newX + 'px';
  background.style.top = newY + 'px';
});




function moveSlider() {
    currentIndex += moveStep;
    sliderWrapper.style.transform = `translateX(-${currentIndex * moveDistance}%)`;
}

function run(){
    // images.forEach((img, index) => {
    //     if (index < 20) {
    //         img.remove();
    //     }
    // });

    const images = document.querySelectorAll('.slider-wrapper img');

    if (images.length >= 625) {
      // 将NodeList转换为数组
      const imageArray = Array.prototype.slice.call(images);
    
      // 选择前20个img元素
      const firstTwentyImages = imageArray.slice(0, 625);
    
      // 遍历这些元素并删除
      firstTwentyImages.forEach(image => {
        if (image.parentNode) { // 检查parentNode是否存在
          image.parentNode.removeChild(image);
        }
      });
    }
    setupSlider()
    console.log("1")
}

// 初始化并启动轮播
setupSlider();
setInterval(moveSlider, intervalTime);
setInterval(run,50000)
// console.log("run")














