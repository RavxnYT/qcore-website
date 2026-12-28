'use client'
import { useRef } from 'react'
import { Scramble } from '@/components/motion/Scramble'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField } from '@/components/ui/Field'
import { Tabs } from '@/components/ui/Tabs'
import { showToast } from '@/stores/toast'

export function Demos() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <div className="grid gap-14 lg:grid-cols-2">
      <section className="grid content-start gap-4">
        <h2>Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <Button data-magnetic>Primary</Button>
          <Button variant="secondary" data-magnetic>
            Secondary
          </Button>
          <Button variant="quiet">Quiet</Button>
          <Button disabled>Disabled</Button>
          <Button onClick={() => showToast('This is a message.')}>Show message</Button>
          <Button variant="secondary" onClick={() => dialog.current?.showModal()}>
            Open dialog
          </Button>
        </div>
        <dialog
          ref={dialog}
          aria-labelledby="lab-dialog"
          className="m-auto max-w-md bg-surface p-8 text-text backdrop:bg-black/70"
        >
          <h3 id="lab-dialog">Cancel this booking?</h3>
          <p className="my-4">Qcore Aqua, table 3, Friday 8 PM.</p>
          <form method="dialog" className="flex gap-3">
            <button className="btn btn-primary cut">Cancel booking</button>
            <button className="btn btn-quiet">Keep it</button>
          </form>
        </dialog>
      </section>
      <section className="grid content-start gap-4">
        <h2>Fields</h2>
        <TextField id="lab-name" label="Name" hint="As you want us to call you." />
        <TextField
          id="lab-phone"
          label="Phone"
          defaultValue="71"
          error="Enter a full Lebanese number, for example 71 748 676."
        />
        <SelectField id="lab-branch" label="Branch">
          <option>Qcore Tabarja</option>
          <option>Qcore Aqua</option>
        </SelectField>
      </section>
      <section className="grid content-start gap-4">
        <h2>Tabs</h2>
        <Tabs
          label="Example"
          tabs={[
            { title: 'Bracket', content: 'Bracket content' },
            { title: 'Schedule', content: 'Schedule content' },
            { title: 'Prizes', content: 'Prize content' },
          ]}
        />
      </section>
      <section className="grid content-start gap-4">
        <h2>Scramble</h2>
        <p className="hud text-lg!">
          <Scramble text="Choose your arena" />
        </p>
      </section>
    </div>
  )
}
