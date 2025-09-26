function rupiah(price) {
  return "Rp " + price.toLocaleString("id-ID");
}

module.exports = {rupiah}