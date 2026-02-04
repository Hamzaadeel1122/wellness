/*
  Free Toothpaste Add to Cart Protector
  Prevents multiple submissions of the free toothpaste product form
*/

(function () {
  const productHandle = document.querySelector(
    '[data-handle="free-travel-size-toothpaste"]'
  );
  if (!productHandle) return;

  console.log("Free toothpaste product detected - initializing protection");

  let isSubmitting = false;
  let hasBeenSubmitted = false;

  const productForm = document.querySelector(
    `[data-handle="free-travel-size-toothpaste"] form`
  );
  if (!productForm) return;

  const originalSubmitHandler = window.onSubmitAtcForm;

  window.onSubmitAtcForm = async function (form, event) {
    if (form.closest('[data-handle="free-travel-size-toothpaste"]')) {
      event.preventDefault();

      if (isSubmitting || hasBeenSubmitted) {
        console.log("Preventing duplicate submission of free toothpaste");
        return;
      }

      isSubmitting = true;

      const btn = form.querySelector(".btn-atc");
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = `
          <div class="spinner-border spinner-border-sm" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        `;
      }

      try {
        const response = await fetch("/cart/add.js", {
          method: "POST",
          body: new FormData(form),
        });

        hasBeenSubmitted = true;

        window.refreshCartContents(response);

        if (btn) {
          btn.innerHTML = window.theme.product.addedToCart || "Added!";
        }

        const offcanvasCart = document.querySelector("#offcanvas-cart");
        if (offcanvasCart && !btn.closest(".modal")) {
          bootstrap.Offcanvas.getOrCreateInstance("#offcanvas-cart").show();
        }
      } catch (error) {
        console.error("Error adding free toothpaste to cart:", error);

        if (btn) {
          btn.disabled = false;
          btn.innerHTML = btn.dataset.textAddToCart || "Add to Cart";
        }

        isSubmitting = false;
      }
    } else {
      return originalSubmitHandler(form, event);
    }
  };

  const setupCartObserver = () => {
    const checkForFreeToothpasteInCart = () => {
      const cartItems = document.querySelectorAll("[data-cart-line-item]");
      for (const item of cartItems) {
        if (item.dataset.productHandle === "free-travel-size-toothpaste") {
          const atcBtn = document.querySelector(
            '[data-handle="free-travel-size-toothpaste"] .btn-atc'
          );
          if (atcBtn) {
            atcBtn.disabled = true;
            atcBtn.innerHTML = "Already in Cart";
          }
          return true;
        }
      }
      return false;
    };

    hasBeenSubmitted = checkForFreeToothpasteInCart();

    const cartObserver = new MutationObserver(() => {
      hasBeenSubmitted = checkForFreeToothpasteInCart();
    });

    const cartContainer = document.querySelector("#offcanvas-cart");
    if (cartContainer) {
      cartObserver.observe(cartContainer, {
        childList: true,
        subtree: true,
      });
    }
  };

  setupCartObserver();
})();
