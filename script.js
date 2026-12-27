var NUMBER = "918850124145"; // WhatsApp number: country code + number, no + or spaces

/* ---------- Prices (original, before offer) ---------- */
/* New Year offer: 1st to 7th January 2027, India time */
var OFFER_START = new Date("2027-01-01T00:00:00+05:30");
var OFFER_END = new Date("2027-01-08T00:00:00+05:30"); // ends at midnight after the 7th
var now = new Date();
var OFFER_PERCENT = now >= OFFER_START && now < OFFER_END ? 25 : 0;
var ONCE_PRICE = 1500;
var WEEKLY_PRICES = {4: 3500, 8: 6000, 12: 9000, 16: 12000, 20: 15000, 24: 18000}; 

function $(id){return document.getElementById(id)}
function link(t){return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(t)}
function inr(n){return "₹" + n.toLocaleString("en-IN")}
function offer(n){return Math.round(n * (100 - OFFER_PERCENT) / 100)}

/* Show or hide the offer everywhere */
document.querySelector(".plan .price").textContent = inr(offer(ONCE_PRICE));
document.querySelector(".plan .was s").textContent = inr(ONCE_PRICE);
[].forEach.call(document.querySelectorAll(".was"), function(el){ el.hidden = !OFFER_PERCENT; });
[].forEach.call(document.querySelectorAll(".offer, .offer-box"), function(el){ el.hidden = now >= OFFER_END; });
if (OFFER_PERCENT) $("offer-when").textContent = "On now, only until 7th January 2027";

/* ---------- Menu ---------- */
var burger = $("burger"), menu = $("menu");
function setMenu(o){
  menu.classList.toggle("open", o);
  burger.setAttribute("aria-expanded", o);
  burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
}
burger.addEventListener("click", function(){ setMenu(!menu.classList.contains("open")); });
menu.addEventListener("click", function(e){ if (e.target.tagName === "A") setMenu(false); });

/* ---------- Weekly plan price ---------- */
var weeks = $("weeks");
function updateWeekly(){
  var w = weeks.value;
  $("wprice").textContent = inr(offer(WEEKLY_PRICES[w]));
  $("wwas").textContent = inr(WEEKLY_PRICES[w]);
  $("wper").textContent = w + " weeks";
}
weeks.addEventListener("change", updateWeekly);
updateWeekly();

/* ---------- Which plan is selected ---------- */
function planFor(kind){
  if (kind === "once")
    return {name: "Personalised Diet Plan (one-time consultation)", price: offer(ONCE_PRICE), was: ONCE_PRICE};
  if (kind === "weekly")
    return {name: "Weekly Diet Plan – " + weeks.value + " weeks", price: offer(WEEKLY_PRICES[weeks.value]), was: WEEKLY_PRICES[weeks.value]};
  return null; // general enquiry
}

/* ---------- Popup ---------- */
var dlg = $("modal"), form = $("order"), err = $("err"), kind = "enquiry";

function openForm(k){
  kind = k;
  var p = planFor(k);
  $("mt").textContent = p ? "Almost there" : "Chat with us";
  $("msub").textContent = p
    ? "Share a few details so we can prepare your plan."
    : "Share a few details and we’ll reply on WhatsApp.";
  $("msum").hidden = !p;
  if (p) $("msum").textContent = p.name + " – " + inr(p.price) + (OFFER_PERCENT ? " (" + OFFER_PERCENT + "% off " + inr(p.was) + ")" : "");
  clearError();
  document.body.classList.add("modal-open");
  dlg.showModal();
}
function closeForm(){ dlg.close(); }

dlg.addEventListener("close", function(){ document.body.classList.remove("modal-open"); });
$("mx").addEventListener("click", closeForm);
dlg.addEventListener("click", function(e){ if (e.target === dlg) closeForm(); }); // click on backdrop

/* Buy now buttons, footer chat link and floating WhatsApp button all open the popup.
   The generic link is a fallback if JavaScript is blocked. */
var generic = link("Hi Mindful Munch! I’d like to know more about your services.");
var openers = document.querySelectorAll(".js-open");
for (var i = 0; i < openers.length; i++){
  (function(el){
    if (el.tagName === "A") el.href = generic;
    el.addEventListener("click", function(e){
      e.preventDefault();
      openForm(el.getAttribute("data-kind"));
    });
  })(openers[i]);
}

/* ---------- Form ---------- */
function val(id){ return $(id).value.trim(); }
function dash(s){ return s || "-"; }

function showError(field, msg){
  err.textContent = msg;
  err.hidden = false;
  field.classList.add("invalid");
  field.focus();
}
function clearError(){
  err.hidden = true;
  var bad = form.querySelectorAll(".invalid");
  for (var i = 0; i < bad.length; i++) bad[i].classList.remove("invalid");
}
form.addEventListener("input", clearError);

form.addEventListener("submit", function(e){
  e.preventDefault();
  clearError();

  if (!val("nm")) return showError($("nm"), "Please enter your name.");

  var age = Number(val("age"));
  if (!val("age") || age < 10 || age > 100) return showError($("age"), "Please enter a valid age.");

  if (!val("ht")) return showError($("ht"), "Please enter your height.");
  if (!val("wt")) return showError($("wt"), "Please enter your current weight.");

  var p = planFor(kind);
  var intro = p
    ? "Hi Mindful Munch! I’d like the " + p.name + " (" + inr(p.price) + (OFFER_PERCENT ? ", New Year offer " + OFFER_PERCENT + "% off " + inr(p.was) : "") + ")."
    : "Hi Mindful Munch! I’d like to know more about your services.";
  var reason = $("svc").value + (val("note") ? " – " + val("note") : "");

  var msg =
intro + "\n\n" +
"*Full Name:* " + val("nm") + "\n" +
"*Age:* " + age + "\n" +
"*Height:* " + val("ht") + "\n" +
"*Current Weight:* " + val("wt") + "\n" +
"*Location:* " + dash(val("loc")) + "\n" +
"*Medical Conditions / Reason for diet plan:* " + reason;

  window.open(link(msg), "_blank", "noopener");
  closeForm();
});

/* ---------- Offer countdown ---------- */
(function(){
  var started = now >= OFFER_START;
  var target = started ? OFFER_END : OFFER_START;
  if (now >= OFFER_END) return;
  if (started) $("count-label").textContent = "Offer ends in";
  function two(n){ return n < 10 ? "0" + n : n; }
  function tick(){
    var left = Math.ceil((target - new Date()) / 1000);
    if (left <= 0) return location.reload(); // switch prices at start and end
    $("cd").textContent = Math.floor(left / 86400);
    $("ch").textContent = two(Math.floor(left / 3600) % 24);
    $("cm").textContent = two(Math.floor(left / 60) % 60);
    $("cs").textContent = two(left % 60);
    setTimeout(tick, 1000);
  }
  tick();
})();

/* ---------- Winter snowfall ---------- */
(function(){
  if (!document.body.classList.contains("winter")) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var sky = document.createElement("div");
  sky.className = "snow";
  sky.setAttribute("aria-hidden", "true");
  var count = innerWidth < 760 ? 18 : 35;
  for (var i = 0; i < count; i++){
    var f = document.createElement("span");
    f.textContent = "❄";
    f.style.left = Math.random() * 100 + "%";
    f.style.fontSize = 8 + Math.random() * 12 + "px";
    f.style.animationDuration = 9 + Math.random() * 10 + "s";
    f.style.animationDelay = -Math.random() * 19 + "s";
    sky.appendChild(f);
  }
  document.body.appendChild(sky);
})();