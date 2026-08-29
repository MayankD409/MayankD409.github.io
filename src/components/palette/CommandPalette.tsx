// The ⌘K palette. cmdk does the filtering and the arrow keys; a native <dialog>
// does the focus trap, Escape, and the backdrop. The command list arrives as
// props, built at build time in src/lib/commands.ts.
import { Command } from 'cmdk'
import { useEffect, useRef, useState } from 'react'
import type { PaletteAction, PaletteCommand } from '../../lib/commands'
import { applyTheme, currentTheme } from '../../lib/theme'
import './palette.css'

interface Props {
  commands: PaletteCommand[]
}

// The nav button fires this; anything else could too.
export const OPEN_EVENT = 'palette:open'

function runAction(action: PaletteAction) {
  if (action.kind === 'go') {
    location.assign(action.href)
  }
  if (action.kind === 'open') {
    window.open(action.url, '_blank', 'noopener')
  }
  if (action.kind === 'theme') {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark')
  }
  if (action.kind === 'copy') {
    copyOrMail(action.text)
  }
}

// Copy the email; if the clipboard says no, open a mail draft instead so the
// click still does something visible.
async function copyOrMail(email: string) {
  try {
    await navigator.clipboard.writeText(email)
  } catch {
    location.assign(`mailto:${email}`)
  }
}

function groupCommands(commands: PaletteCommand[]) {
  const groups = new Map<string, PaletteCommand[]>()
  for (const command of commands) {
    const list = groups.get(command.group) ?? []
    groups.set(command.group, [...list, command])
  }
  return [...groups]
}

export default function CommandPalette({ commands }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const groups = groupCommands(commands)

  useEffect(() => {
    const element = dialog.current
    if (!element) {
      return
    }
    if (open && !element.open) {
      element.showModal()
      // showModal() hands focus to cmdk's root div (it has tabindex -1), not
      // the input, so a visitor typing straight after ⌘K would type nowhere.
      element.querySelector('input')?.focus()
    }
    if (!open && element.open) {
      element.close()
    }
  }, [open])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((current) => !current)
      }
    }
    function onOpenEvent() {
      delete document.querySelector<HTMLElement>('#palette-button')?.dataset.clicked
      setOpen(true)
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener(OPEN_EVENT, onOpenEvent)

    // Someone clicked the nav button before this island was ready.
    const button = document.querySelector<HTMLElement>('#palette-button')
    if (button?.dataset.clicked) {
      delete button.dataset.clicked
      setOpen(true)
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener(OPEN_EVENT, onOpenEvent)
    }
  }, [])

  function choose(command: PaletteCommand) {
    setOpen(false)
    runAction(command.action)
  }

  // A click on the backdrop lands on the dialog element itself.
  function onClick(event: React.MouseEvent<HTMLDialogElement>) {
    if (event.target === dialog.current) {
      setOpen(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Command palette"
      onClose={() => setOpen(false)}
      onClick={onClick}
    >
      {open && (
        <Command label="Command palette">
          <Command.Input placeholder="Type a command or search…" autoFocus />
          <Command.List>
            <Command.Empty>No matches.</Command.Empty>
            {groups.map(([group, items]) => (
              <Command.Group key={group} heading={group}>
                {items.map((command) => (
                  <Command.Item
                    key={command.label}
                    value={command.label}
                    keywords={command.keywords}
                    onSelect={() => choose(command)}
                  >
                    <span>{command.label}</span>
                    {command.hint && <span className="hint">{command.hint}</span>}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>
        </Command>
      )}
    </dialog>
  )
}
