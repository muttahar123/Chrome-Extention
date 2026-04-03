// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault()
    const target = document.querySelector(this.getAttribute("href"))
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
        block: "start",
      })
    }
  })
})

// Add scroll effect to header
window.addEventListener("scroll", () => {
  const header = document.querySelector(".header")
  if (window.scrollY > 100) {
    header.style.background = "rgba(255, 255, 255, 0.95)"
    header.style.boxShadow = "0 2px 20px rgba(0, 0, 0, 0.1)"
  } else {
    header.style.background = "rgba(255, 255, 255, 0.9)"
    header.style.boxShadow = "none"
  }
})

// Animate elements on scroll
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = "1"
      entry.target.style.transform = "translateY(0)"
    }
  })
}, observerOptions)

// Observe all cards and sections
document.addEventListener("DOMContentLoaded", () => {
  const animatedElements = document.querySelectorAll(".feature-card, .step, .theme-card, .stat")

  animatedElements.forEach((el) => {
    el.style.opacity = "0"
    el.style.transform = "translateY(30px)"
    el.style.transition = "opacity 0.6s ease, transform 0.6s ease"
    observer.observe(el)
  })
})

// Add click handlers for CTA buttons
document.querySelectorAll(".cta-button, .primary-button, .cta-main-button").forEach((button) => {
  button.addEventListener("click", () => {
    // Add your Chrome Web Store URL here
    window.open("https://chrome.google.com/webstore", "_blank")
  })
})

// Add click handler for demo button
document.querySelector(".secondary-button").addEventListener("click", () => {
  // Add your demo video URL or modal here
  alert("Demo video coming soon!")
})

// Add hover effects for theme cards
document.querySelectorAll(".theme-card").forEach((card) => {
  card.addEventListener("mouseenter", function () {
    this.style.transform = "scale(1.05) rotateY(5deg)"
  })

  card.addEventListener("mouseleave", function () {
    this.style.transform = "scale(1) rotateY(0deg)"
  })
})

// Counter animation for stats
function animateCounter(element, target) {
  let current = 0
  const increment = target / 100
  const timer = setInterval(() => {
    current += increment
    if (current >= target) {
      current = target
      clearInterval(timer)
    }

    if (target >= 1000) {
      element.textContent = Math.floor(current / 1000) + "K+"
    } else if (target >= 1000000) {
      element.textContent = Math.floor(current / 1000000) + "M+"
    } else {
      element.textContent = Math.floor(current) + (target === 4.8 ? "★" : "+")
    }
  }, 20)
}

// Trigger counter animation when stats section is visible
const statsObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const statNumbers = entry.target.querySelectorAll(".stat-number")
        const targets = [100, 10000, 4.8, 1000000]

        statNumbers.forEach((stat, index) => {
          animateCounter(stat, targets[index])
        })

        statsObserver.unobserve(entry.target)
      }
    })
  },
  { threshold: 0.5 },
)

document.addEventListener("DOMContentLoaded", () => {
  const statsSection = document.querySelector(".stats")
  if (statsSection) {
    statsObserver.observe(statsSection)
  }
})
