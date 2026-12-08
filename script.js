var NUMBER = "918850124145"; // WhatsApp number: country code + number, no + or spaces

/* ---------- Prices ---------- */
var ONCE_PRICE = 1500;
var WEEKLY_PRICES = {4: 4000, 6: 6000, 8: 9000, 12: 12000, 16: 15000, 20: 18000, 24: 21000}; // 24 weeks: please confirm

function $(id){return document.getElementById(id)}
function link(t){return "https://wa.me/" + NUMBER + "?text=" + encodeURIComponent(t)}
function inr(n){return "₹" + n.toLocaleString("en-IN")}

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
  $("wprice").textContent = inr(WEEKLY_PRICES[w]);
  $("wper").textContent = w + " weeks";
}
weeks.addEventListener("change", updateWeekly);
updateWeekly();

/* ---------- Which plan is selected ---------- */
function planFor(kind){
  if (kind === "once")
    return {name: "Personalised Diet Plan (one-time consultation)", price: ONCE_PRICE};
  if (kind === "weekly")
    return {name: "Weekly Diet Plan – " + weeks.value + " weeks", price: WEEKLY_PRICES[weeks.value]};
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
  if (p) $("msum").textContent = p.name + " – " + inr(p.price);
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
    ? "Hi Mindful Munch! I’d like the " + p.name + " (" + inr(p.price) + ")."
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