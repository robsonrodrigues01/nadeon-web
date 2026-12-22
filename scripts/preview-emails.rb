# Galeria dos e-mails com dados de exemplo. Rode antes: node scripts/build-emails.mjs
# A pasta build/emails/preview/ é a que vai para o artifact no Claude.
require "cgi"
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
# O calendário é escrito em Markdown; aqui vira uma página da galeria.
calendar = File.readlines(File.join(root, "docs/emails/calendario-2027.md"), chomp: true)
rows = []
body = calendar.reject { |l| l.start_with?("| ---") }.chunk_while { |a, b| a.start_with?("|") == b.start_with?("|") }.map do |block|
  if block.first.start_with?("|")
    head, *lines = block.map { |l| l.delete_prefix("| ").delete_suffix(" |").split(" | ").map { |c| CGI.escapeHTML(c.strip) } }
    rows.concat(lines) if head.first == "Data"
    items = lines.map { |cells| "<tr>#{cells.zip(head).map { |c, h| "<td data-h=\"#{h}\">#{c}</td>" }.join}</tr>" }
    "<table><thead><tr>#{head.map { |h| "<th scope=\"col\">#{h}</th>" }.join}</tr></thead><tbody>#{items.join}</tbody></table>"
  else
    block.join("\n").split(/\n{2,}/).map do |part|
      text = CGI.escapeHTML(part.strip).gsub(/\*\*(.+?)\*\*/m, '<strong>\1</strong>').gsub(/`(.+?)`/, '<code>\1</code>')
      if text.start_with?("## ") then "<h2>#{text[3..]}</h2>"
      elsif text.start_with?("# ") then "<h1>#{text[2..]}</h1>"
      elsif text.start_with?("- ") then "<ul>#{text.split(/^- /).drop(1).map { |i| "<li>#{i}</li>" }.join}</ul>"
      else "<p>#{text}</p>" end
    end.join
  end
end.join
page = File.read(File.join(root, "emails/calendar.html")).sub("<!-- CALENDAR -->") { body }.sub("</head>", helper)
FileUtils.mkdir_p(File.join(preview, "plan"))
File.write(File.join(preview, "plan/calendario-2027.html"), page)
emails.unshift({ name: "plan/calendario-2027", title: "Calendário 2027", subject: "Calendário 2027",
                 preview: "#{rows.size} edições, com assunto, prévia, produto e botão.", when: "terças e quintas, 10h de Nova York" })

gallery = File.read(File.join(root, "emails/gallery.html"))
File.write(File.join(preview, "index.html"), gallery.sub(%r{/\* EMAILS \*/ ?\[\]}) { JSON.generate(emails) })
