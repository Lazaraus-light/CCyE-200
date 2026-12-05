-- Interim PDF preview only: turns Obsidian callouts ("> [!todo]") into a bold label.
-- The Report Exporter port will render callouts with their own style.

local labels = {
  todo = "To be written",
  note = "Note",
  warning = "Warning",
  caution = "Caution",
  example = "Example",
}

function BlockQuote(el)
  local first = el.content[1]
  if not first or (first.t ~= "Para" and first.t ~= "Plain") then return nil end
  local head = first.content[1]
  if not head or head.t ~= "Str" then return nil end
  local kind = head.text:match("^%[!(%a+)%]$")
  if not kind then return nil end
  table.remove(first.content, 1)
  if first.content[1] and (first.content[1].t == "Space" or first.content[1].t == "SoftBreak") then
    table.remove(first.content, 1)
  end
  local label = labels[kind:lower()] or (kind:sub(1, 1):upper() .. kind:sub(2))
  table.insert(first.content, 1, pandoc.Strong({ pandoc.Str(label .. ":") }))
  table.insert(first.content, 2, pandoc.Space())
  if #first.content == 2 then table.remove(first.content, 2) end
  return el
end
