/**
 * Fait « voler » la photo du produit depuis le bouton cliqué jusqu'à l'icône du panier
 * (élément #cart-icon dans le header). Résout la promesse quand l'animation est terminée.
 * Sans dépendance : Web Animations API. Désactivée si l'utilisateur préfère moins d'animations.
 */
export function flyToCart(from: HTMLElement, src: string): Promise<void> {
  const target = document.getElementById("cart-icon");
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return Promise.resolve();

  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const size = 56;
  const startX = a.left + a.width / 2;
  const startY = a.top + a.height / 2;
  const dx = b.left + b.width / 2 - startX;
  const dy = b.top + b.height / 2 - startY;

  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  Object.assign(img.style, {
    position: "fixed", zIndex: "60", pointerEvents: "none",
    left: `${startX - size / 2}px`, top: `${startY - size / 2}px`,
    width: `${size}px`, height: `${size}px`,
    objectFit: "contain", background: "#fff", padding: "6px", borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,.25)",
  });
  document.body.appendChild(img);

  const anim = img.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(.85)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.2)`, opacity: 0.3 },
    ],
    { duration: 700, easing: "cubic-bezier(.4,0,.2,1)" },
  );
  return anim.finished.then(() => undefined, () => undefined).finally(() => img.remove());
}
