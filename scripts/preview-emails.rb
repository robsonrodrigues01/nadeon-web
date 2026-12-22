# Galeria dos e-mails com dados de exemplo. Rode antes: node scripts/build-emails.mjs
# A pasta build/emails/preview/ é a que vai para o artifact no Claude.
require "json"
require "fileutils"
require "liquid"

module ShopifyFilters
  def money(cents) = format("$%.2f", cents.to_i / 100.0)
  def money_with_currency(cents) = "#{money(cents)} USD"
  def img_url(line, _size = nil) = "../products/#{line['image']}.webp"
  def format_code(code) = code.upcase.scan(/.{1,4}/).join(" ")
  def format_address(address) = address["lines"].join("<br>")
end

root = File.expand_path("..", __dir__)
out = File.join(root, "build/emails")
preview = File.join(out, "preview")
data = JSON.parse(File.read(File.join(root, "emails/samples.json")))
env = Liquid::Environment.build { |e| e.register_filter(ShopifyFilters) }
fill = ->(text) { Liquid::Template.parse(text, environment: env, error_mode: :strict).render!(data) }
# Só na prévia: links abrem fora da galeria, e a página informa a própria altura.
helper = '<base target="_blank"><script>addEventListener("load",()=>new ResizeObserver(()=>parent.postMessage({height:document.body.offsetHeight},"*")).observe(document.body))</script></head>'

emails = JSON.parse(File.read(File.join(out, "manifest.json")))
emails.each do |email|
  html = fill.(File.read(File.join(out, "#{email['name']}.html")))
  html = html.gsub(%r{https://www.nadeonlabs.com/(email|products)/}, '../\1/').sub("</head>", helper)
  file = File.join(preview, "#{email['name']}.html")
  FileUtils.mkdir_p(File.dirname(file))
  File.write(file, html)
  email["subject"] = fill.(email["subject"])
  email["preview"] = fill.(email["preview"])
end

FileUtils.cp_r(File.join(root, "public/email"), preview)
FileUtils.mkdir_p(File.join(preview, "products"))
data["subtotal_line_items"].each do |line|
  FileUtils.cp(File.join(root, "public/products/#{line['image']}.webp"), File.join(preview, "products"))
end
gallery = File.read(File.join(root, "emails/gallery.html"))
File.write(File.join(preview, "index.html"), gallery.sub(%r{/\* EMAILS \*/ ?\[\]}) { JSON.generate(emails) })
