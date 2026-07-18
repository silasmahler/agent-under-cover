'use client'

import { useState } from 'react'

export function RulesButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        aria-label="Spielregeln anzeigen"
        onClick={() => setOpen(true)}
        className="fixed top-4 right-4 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-sm font-bold text-white shadow-lg"
      >
        ?
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-md flex-col overflow-y-auto rounded-2xl bg-white p-6 text-left shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Spielregeln – Agent Undercover</h2>
              <button
                aria-label="Schließen"
                className="text-xl leading-none text-neutral-400"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="flex flex-col gap-4 text-sm text-neutral-700">
              <section>
                <h3 className="mb-2 text-sm font-bold tracking-wide text-neutral-900 uppercase">
                  1. Grundlegendes
                </h3>
                <div className="flex flex-col gap-2">
                  <p>
                    Bei Rundenstart wird automatisch ein geheimer <strong>Ort</strong>{' '}
                    zufällig ausgewählt (z.B. &quot;Friedhof&quot;, &quot;Flughafen&quot;
                    …). Jeder Spieler bekommt eine Rolle zugewiesen.
                  </p>
                  <p>
                    Reihum stellen sich alle Spieler Fragen zum Ort, ohne ihn direkt zu
                    verraten (z.B. &quot;Was trägst du bei der Arbeit?&quot;).
                  </p>
                  <p>
                    Es gibt mindestens 1 Agenten pro Runde, der Spielleiter kann aber auch
                    mehrere Agenten gleichzeitig einstellen.
                  </p>

                  <p className="mt-1 font-semibold text-neutral-900">Regeln beim Fragen</p>
                  <p>
                    Man darf die Frage nicht an die Person zurückgeben, die sie gerade
                    gestellt hat, und Ja/Nein-Fragen sollten vermieden werden, damit mehr
                    Informationen preisgegeben werden.
                  </p>

                  <p className="mt-1 font-semibold text-neutral-900">Callout &amp; Verdächtigen</p>
                  <p>
                    Jederzeit – auch schon mittendrin, nicht erst am Ende – können Spieler
                    jemanden als Agenten callouten (offen vermuten). Kommt dabei eine
                    Mehrheit zustande, endet die Runde sofort.
                  </p>
                  <p>
                    Ein Agent kann außerdem jederzeit versuchen, den echten Ort zu erraten
                    – auch das beendet die Runde sofort.
                  </p>
                  <p>
                    Endet die Runde, bekommt der Spielleiter eine Schaltfläche &quot;Rollen
                    aufdecken&quot;. Danach sehen alle Spieler die Rollen aller anderen –
                    wurden alle Agenten enttarnt, gewinnen die Undercover-Spieler, sonst
                    die Agenten.
                  </p>
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-sm font-bold tracking-wide text-neutral-900 uppercase">
                  2. Undercover-Spieler
                </h3>
                <div className="flex flex-col gap-2">
                  <p>
                    Undercover-Spieler erfahren den Ort und bekommen eine dazu passende
                    Rolle (z.B. &quot;Totengräber&quot; am Friedhof). Sie kennen also den
                    Ort und ihre eigene Rolle.
                  </p>
                  <p>
                    Ihre Antworten müssen sie im Rahmen ihrer Rolle geben (z.B. als
                    &quot;Totengräber&quot; über ihren Arbeitsalltag sprechen), ohne den
                    Ort direkt zu verraten.
                  </p>
                  <p>
                    Ziel ist es, anhand der Antworten der anderen herauszufinden, wer
                    keine Ahnung vom Ort hat – das sind die Agenten.
                  </p>
                  <p>
                    Dafür können sie sich bei jedem anderen Spieler mit +/- Knöpfen
                    notieren, wie verdächtig er ihnen vorkommt, und zusätzlich die Liste
                    der 20 möglichen Orte dieser Runde einsehen.
                  </p>
                </div>
              </section>

              <section>
                <h3 className="mb-2 text-sm font-bold tracking-wide text-neutral-900 uppercase">
                  3. Agenten
                </h3>
                <div className="flex flex-col gap-2">
                  <p>
                    Agenten sehen eine Liste von 20 möglichen Orten dieser Runde, wissen
                    aber nicht, welcher davon der gesuchte, echte Ort ist.
                  </p>
                  <p>
                    Ziel ist es, unentdeckt zu bleiben und sich möglichst überzeugend
                    durchzumogeln, oder sogar den echten Ort zu erraten.
                  </p>
                  <p>
                    Bei den 20 möglichen Orten haben sie eigene +/- Knöpfe: Damit können
                    sie sich notieren, welche Orte sie für wahrscheinlich halten oder
                    anhand der Antworten der anderen bereits ausschließen können.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
