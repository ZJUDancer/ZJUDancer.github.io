import TypeIt from 'typeit'

// =========== Typing Carousel ================
// 数据来自 author.yaml 的 summary（首页隐藏的 ul#typing-carousel-data）。
// 覆盖主题默认节奏：句子变长后，打字/删除提速，并在每句打完后停 1.6s 让人读完，
// 否则长句会刚打完就被删掉。
function boot() {
  const $ul = document.getElementById('typing-carousel-data')?.children
  if ($ul == null || $ul.length === 0) return

  const strings = Array.from($ul).map($el => $el.textContent)

  let typeItInstance = new TypeIt('#typed', {
    speed: 60,
    deleteSpeed: 30,
    lifeLike: false,
    breakLines: false,
    cursorChar: '|',
    waitUntilVisible: true,
    html: false,
    loop: true
  })

  // Add all strings to the chain, with a reading pause after each line
  strings.forEach((string, index) => {
    typeItInstance = typeItInstance.type(string).pause(1600)
    if (index < strings.length - 1) {
      typeItInstance = typeItInstance.delete(string.length)
    }
  })

  typeItInstance.go()
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot)
} else {
  boot()
}