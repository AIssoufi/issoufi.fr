# Deviations

A ticket session never stops to ask. When the ticket, the design or the docs leave a point open, it takes the choice that is cheapest to undo, writes it down where the designer will see it, and goes on (`ticket-deviations` skill). So questions never block the flow of tickets, and no choice made alone stays hidden until someone stumbles on it.

## What is a deviation

- the ticket is unclear, incomplete, or contradicts the code, the design or another document;
- a choice nobody made yet: a text, a color, a state, a behavior, a library, a name visitors see;
- a step that needs the owner: a secret, an account, a paid service, a permission;
- something found outside the ticket: a bug, a risk, a missing test;
- a part of the ticket left undone, and why.

What a source already settles (the ticket, the design, the docs) is not a deviation: the session does what it says.

## Where they are written

One file per ticket, `docs/deviations/<KEY>.md`, so that tickets running at the same time never touch the same file, with a README that tells the designer how to answer. The entries are written in French, for the designer and the owner. Each one, numbered `ISF-35-E1`, `ISF-35-E2`…, holds its title, whether it blocks the merge, what the session found, its provisional choice and the question, then two lines for later: `Réponse` and `Suivi`.

The file reaches `develop` with the pull request of its ticket. When the ticket waits, the session publishes it at once, in a pull request that holds only that file, so that the designer reads it while the ticket waits.

## Blocking or not

A deviation blocks only when no choice is safe to merge without an answer: a choice that would lose or expose data, touch security or a secret, publish something hard to take back, or when the core of the ticket cannot work without the answer. Even then, the session does every part that does not depend on it and opens its pull request: a blocking deviation only stops the merge.

## Answers

The designer answers on the `Réponse` line, through a pull request on `develop`, or gives the answer to the owner, who passes it on. The master finds the answers on `develop` and forwards each one to the session of its ticket while that session is open. For a ticket already merged, an answer that asks for a change becomes a follow-up issue, which applies it and fills the `Suivi` line. An answer that keeps the provisional choice needs nothing more.
