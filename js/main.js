// 臻芯智药 - 主交互脚本

// Navbar scroll effect
document.addEventListener("DOMContentLoaded", function() {
  document.querySelectorAll("[data-current-year]").forEach(function(el) {
    el.textContent = new Date().getFullYear()
  })
  const navbar = document.querySelector(".navbar")
  if (navbar) {
    window.addEventListener("scroll", function() {
      if (window.scrollY > 50) {
        navbar.classList.add("scrolled")
      } else {
        navbar.classList.remove("scrolled")
      }
    })
  }

  // Mobile nav toggle
  const toggle = document.querySelector(".nav-toggle")
  const menu = document.querySelector(".mobile-menu")
  if (toggle && menu) {
    toggle.addEventListener("click", function() {
      menu.classList.toggle("open")
    })
    menu.querySelectorAll("a").forEach(function(link) {
      link.addEventListener("click", function() {
        menu.classList.remove("open")
      })
    })
  }

  // Scroll reveal animation
  const revealElements = document.querySelectorAll(".fade-up")
  function checkReveal() {
    revealElements.forEach(function(el) {
      const top = el.getBoundingClientRect().top
      const windowHeight = window.innerHeight
      if (top < windowHeight - 60) {
        el.classList.add("visible")
      }
    })
  }
  checkReveal()
  window.addEventListener("scroll", checkReveal)

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener("click", function(e) {
      e.preventDefault()
      var target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    })
  })

  // Copy URL for QR page
  const copyBtn = document.getElementById("copyUrlBtn")
  if (copyBtn) {
    copyBtn.addEventListener("click", function() {
      const urlEl = document.getElementById("currentUrl")
      if (urlEl) {
        navigator.clipboard.writeText(urlEl.textContent).then(function() {
          copyBtn.textContent = "已复制！"
          setTimeout(function() { copyBtn.textContent = "复制链接" }, 2000)
        })
      }
    })
  }

  // ==================== Mall / Cart ====================
  let cart = JSON.parse(localStorage.getItem("zhenxin_cart") || "[]")

  function saveCart() {
    localStorage.setItem("zhenxin_cart", JSON.stringify(cart))
  }

  function updateCartCount() {
    const badges = document.querySelectorAll(".cart-count")
    const total = cart.reduce(function(sum, item) { return sum + item.qty }, 0)
    badges.forEach(function(b) { b.textContent = total; b.style.display = total > 0 ? "flex" : "none" })
  }

  function renderCart() {
    const container = document.getElementById("cartItems")
    const totalEl = document.getElementById("cartTotal")
    if (!container) return
    if (cart.length === 0) {
      container.innerHTML = "<div class=\"empty-cart\"><i class=\"fas fa-shopping-cart\"></i><p>购物车是空的</p></div>"
      if (totalEl) totalEl.textContent = "¥0"
      updateCartCount()
      return
    }
    var html = ""
    var total = 0
    cart.forEach(function(item, index) {
      var subtotal = item.price * item.qty
      total += subtotal
      html += "<div class=\"cart-item\">"
      html += "<div class=\"cart-item-info\">"
      html += "<div class=\"cart-item-name\">" + item.name + "</div>"
      html += "<div class=\"cart-item-price\">¥" + item.price + "</div>"
      html += "</div>"
      html += "<div class=\"cart-item-qty\">"
      html += "<button class=\"qty-btn\" onclick=\"updateQty(" + index + ",-1)\">-</button>"
      html += "<span>" + item.qty + "</span>"
      html += "<button class=\"qty-btn\" onclick=\"updateQty(" + index + ",1)\">+</button>"
      html += "</div>"
      html += "<button class=\"cart-remove\" onclick=\"removeItem(" + index + ")\" title=\"移除\"><i class=\"fas fa-times\"></i></button>"
      html += "</div>"
    })
    container.innerHTML = html
    if (totalEl) totalEl.textContent = "¥" + total
    updateCartCount()
  }

  window.addToCart = function(name, price) {
    var existing = cart.findIndex(function(item) { return item.name === name })
    if (existing >= 0) {
      cart[existing].qty += 1
    } else {
      cart.push({ name: name, price: price, qty: 1 })
    }
    saveCart()
    renderCart()
    // Show cart panel
    var panel = document.getElementById("cartPanel")
    if (panel) panel.classList.add("open")
    // Notification
    showNotification("已添加 " + name + " 到购物车")
  }

  window.updateQty = function(index, delta) {
    if (index < 0 || index >= cart.length) return
    cart[index].qty += delta
    if (cart[index].qty <= 0) {
      cart.splice(index, 1)
    }
    saveCart()
    renderCart()
  }

  window.removeItem = function(index) {
    if (index < 0 || index >= cart.length) return
    cart.splice(index, 1)
    saveCart()
    renderCart()
  }

  function showNotification(msg) {
    var n = document.createElement("div")
    n.className = "notification"
    n.innerHTML = msg
    document.body.appendChild(n)
    setTimeout(function() { n.classList.add("show") }, 10)
    setTimeout(function() {
      n.classList.remove("show")
      setTimeout(function() { n.remove() }, 300)
    }, 2500)
  }

  // Cart panel toggle
  var cartToggle = document.getElementById("cartToggle")
  var cartPanel = document.getElementById("cartPanel")
  if (cartToggle && cartPanel) {
    cartToggle.addEventListener("click", function() {
      cartPanel.classList.toggle("open")
    })
    var closeBtn = cartPanel.querySelector(".cart-close")
    if (closeBtn) {
      closeBtn.addEventListener("click", function() { cartPanel.classList.remove("open") })
    }
  }

  // Checkout
  var checkoutBtn = document.getElementById("checkoutBtn")
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function() {
      if (cart.length === 0) {
        showNotification("购物车是空的")
        return
      }
      showNotification("订单提交成功！我们将尽快与您联系。")
      cart = []
      saveCart()
      renderCart()
      var panel = document.getElementById("cartPanel")
      if (panel) panel.classList.remove("open")
    })
  }

  // Initialize cart
  renderCart()

  // Set current URL on QR page
  var urlEl = document.getElementById("currentUrl")
  if (urlEl) {
    urlEl.textContent = window.location.href
  }
})

// QR Code generation function
function generateQR(text, elementId) {
  if (typeof QRCode !== "undefined") {
    new QRCode(document.getElementById(elementId), {
      text: text,
      width: 180,
      height: 180,
      colorDark: "#0a1628",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    })
  }
}

// Footer QR code generation
document.addEventListener("DOMContentLoaded", function() {
  setTimeout(function() {
    var footerQr = document.getElementById("footerQr");
    if (footerQr && typeof QRCode !== "undefined") {
      var url = "https://qian21301-bit.github.io/zhenxin-platform/";
      new QRCode(footerQr, {
        text: url,
        width: 100,
        height: 100,
        colorDark: "#0a1628",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
      });
    }
  }, 2000);
});
