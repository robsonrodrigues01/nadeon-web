# Prévia dos e-mails com dados de exemplo. Rode antes: node scripts/build-emails.mjs
require "json"
require "fileutils"
require "liquid"

module ShopifyFilters
  def money(cents) = format("$%.2f", cents.to_i / 100.0)
  def money_with_currency(cents) = "#{money(cents)} USD"
  def img_url(line, _size = nil) = "https://www.nadeonlabs.com/products/#{line['image']}-1.webp"
  def format_address(address) = address["lines"].join("<br>")
end

root = File.expand_path("..", __dir__)
out = File.join(root, "build/emails")
data = JSON.parse(File.read(File.join(root, "emails/samples.json")))
env = Liquid::Environment.build { |e| e.register_filter(ShopifyFilters) }

emails = JSON.parse(File.read(File.join(out, "manifest.json")))
emails.each do |email|
  html = Liquid::Template.parse(File.read(File.join(out, "#{email['name']}.html")), environment: env, error_mode: :strict).render!(data)
  # As imagens ainda não estão no ar: a prévia usa as da pasta public/.
  html = html.gsub("https://www.nadeonlabs.com/email/", "file://#{root}/public/email/")
  file = File.join(out, "preview", "#{email['name']}.html")
  FileUtils.mkdir_p(File.dirname(file))
  File.write(file, html)
end

# Uma página com todos: computador à esquerda, celular à direita.
frames = emails.map do |email|
  subject = Liquid::Template.parse(email["subject"], environment: env).render(data)
  sizes = [[680, "Computador"], [375, "Celular"]].map do |width, label|
    "<figure><figcaption>#{label}</figcaption><iframe title='#{email['name']}, #{label}' src='#{email['name']}.html' width='#{width}' height='900'></iframe></figure>"
  end
  "<section><h2>#{subject}</h2><p>#{email['preview']}</p><div>#{sizes.join}</div></section>"
end
File.write(File.join(out, "preview/index.html"), <<~HTML)
  <!DOCTYPE html><html lang="pt-BR"><meta charset="utf-8"><title>E-mails da Nadeon</title>
  <style>body{font:16px system-ui;margin:32px;background:#eee;color:#222}section{margin-bottom:56px}h2{margin:0}p{margin:4px 0 16px}div{display:flex;gap:24px;flex-wrap:wrap}figure{margin:0}iframe{border:0;background:#fff}</style>
  <h1>E-mails da Nadeon</h1>#{frames.join}</html>
HTML
