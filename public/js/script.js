// Example starter JavaScript for disabling form submissions if there are invalid fields
(() => {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })
})()

const taxSwitch = document.getElementById("taxSwitch");

if (taxSwitch) {
  taxSwitch.addEventListener("change", () => {
    const includeTaxes = taxSwitch.checked;
    document.body.classList.toggle("taxes-visible", includeTaxes);

    document.querySelectorAll(".listing-price").forEach((priceElement) => {
      const basePrice = Number(priceElement.dataset.basePrice);
      const displayPrice = includeTaxes ? Math.round(basePrice * 1.18) : basePrice;
      priceElement.textContent = `₹${displayPrice.toLocaleString("en-IN")}`;
    });
  });
}

const activeFilter = document.querySelector(".filter.active");

if (activeFilter) {
  activeFilter.scrollIntoView({
    behavior: "instant",
    block: "nearest",
    inline: "center",
  });
}
