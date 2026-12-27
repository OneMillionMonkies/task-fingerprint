# Reply with a task fingerprint

A task fingerprint is your reply plus the things that led you to it: a message, something you said out loud, a song, some code, an argument with an AI. You choose what goes in. This kit turns it into a cloud of dots that you can post.

![A cloud of cream and blue dots over the title "Leave the wrong number on the card"](examples/wrong-on-purpose.png)

This is what one looks like. Ines and the bakery are made up.

## Make one

You need a computer and a web browser. There's nothing to install and no account to make.

1. **Get the page.** Open [`task-fingerprint.html`](task-fingerprint.html) here on GitHub, press the download button (its label is "Download raw file"), and open the file you downloaded.
2. **Collect your pieces.** Press "Copy the words for my AI" and paste them into the AI you already use. It asks what you think before it says what it thinks, then helps you pick what to share. Paste its last answer into the page. If you'd rather not use an AI, press "Start with a blank one" and fill it in.
3. **Post it.** Press "Save the picture" and reply on X to the post you're answering, in your own words, with the picture.

Two or three pieces are enough.

## What the picture shows

- Each dot is a letter. Cream is a person, blue is AI, gray is someone else or not said.
- Each stream of dots is one piece. The newest version is the outermost layer.
- Dots running between two streams are words that carried over from one to the other.
- Hollow dots are something you kept out. They say that it exists and nothing more.
- The code in the corner changes if anybody changes a word, a label or a step.

You say who wrote what, and nobody checks it. The code can show that something changed. It can't show that any of it is true.

Music, photos and links don't get dots of their own yet. What you write about them does.

## What other people can see

The page works offline and sends nothing anywhere.

- **The picture** has your title, the line under it, the post it answers and the code. Your pieces can't be read from it.
- **The record** ("Save the record") has every word you put in. Share it only if you want people to look underneath. It opens in the same page, which says if something in it was changed.
- **Things you kept out** aren't in either one, except for the few words you put after "KEPT OUT:".

## Write it by hand

It's a plain text file. This is a whole one:

```
TITLE: I'd keep the driver
BY: Theo
ANSWERS: 1mm.ink/1

== PIECE: Voice note from the bus
ME: The driver waited for a lady who was running. No schedule in the world would have done that. I don't want the bus that's always on time, I want the one that waits.

== VERSION 1
ME: I don't want the bus that's always on time. I want the one that waits.
```

Start each line with `ME:`, `AI:` or `OTHER:`. Pieces go in the order they happened, and what you ended up saying is the last version. If you change your mind later, add `== VERSION 2` below. The older version and its code stay as they were.

The rest of the labels are in [`ask-your-ai.txt`](ask-your-ai.txt), and [the longer example](examples/wrong-on-purpose.txt) uses most of them.

## For AIs, and for people who code

- `ask-your-ai.txt` has the steps and the whole format. Follow it with the person you're helping. Ask what they think first, and label your own words as AI.
- `node source/make.js my-fingerprint.txt` writes the record. It also makes the picture if you've installed `@napi-rs/canvas`.
- `node source/test.js` runs the checks. `node source/build.js` puts the page back together after a change in `source/`.
- Two pieces are joined when they share words in a row: three if you said one led to the other, five if you didn't.

## Reuse it

The kit is free to use, change and share under the [MIT license](LICENSE). The two typefaces inside it, IBM Plex Mono and Roboto Mono, keep their own licenses, which are in [`source/type/`](source/type). What you make with the kit is yours.

This comes from [One Million Monkies](https://onemillionmonkies.com).
