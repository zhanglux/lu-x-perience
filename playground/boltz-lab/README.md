# From 1,001 rows to a shortlist you can defend

A prototype of a triage view for [Boltz Lab](https://boltz.com), the platform scientists use to run virtual screens against a protein target.

**Live demo:** <https://zhanglux.github.io/lu-x-perience/playground/boltz-lab/>

## The problem

A virtual screen against BRD4 finished. It looked at 20,057 molecules and kept 1,001. The results screen sorts them by one number, Binding Confidence, and hands you the list.

Then you star the ones you want. A star adds the molecule to the project catalogue, which is the order list. You send those structures to Enamine, wait three to six weeks for synthesis and another four to eight for delivery, and spend a few hundred dollars per molecule. So a star is a real decision: about $600 and two months each.

Two things make that decision hard in a sorted table.

**You cannot see what the list is made of.** In this data, 39 of the top 50 rows are the same chemical series. They are one scaffold wearing 39 hats. If you order the top ten, you have really ordered one bet. If that scaffold fails for a reason that has nothing to do with the score, like solubility, the whole order fails at once.

**The score reads as more precise than it is.** Binding Confidence is the model's probability that a molecule binds. It is not a measured affinity. Reading 0.93 as better than 0.90 is reading noise. And the molecules that score highest are the ones that look most like molecules the model has already seen, which is exactly the opposite of what a screen for *novel* binders is for.

## What I changed

Three screens, which you can switch between in the demo.

### 1. Table today

The screen as it is now. 1,001 rows, sorted. It is here so the two views can be compared.

![The table as it is today](screenshots/1-table-today.png)

### 2. Triage

The same 1,001 molecules, grouped into the 12 chemical series they actually belong to.

Each series shows its size, its best and median score, the spread of its scores, how close it is to a known BRD4 binder, and how many of its members carry a liability flag. Tetrahydroquinoline looks strong until you see that 93% of it is flagged for cLogP.

Each series is labelled for novelty: known chemotype, known-adjacent, or novel here. This is the tension the flat table hides. The known chemotypes score highest because the model has seen them. The novel ones are what you ran the screen for.

![The triage view, grouped by chemical series](screenshots/2-triage.png)

The order list builds in the panel beside you, so you can see what you have before you commit to it: how many of the 12 series you cover, how concentrated the list is, the property spread against the whole screen, and the flags you are carrying. It says things like "67% of your picks are Triazolodiazepine. If that series fails, the whole order fails with it."

### 3. Why this one

Starring opens one short step instead of silently adding a row.

It says what the score is worth at that moment: the confidence band rather than the point value, how many other molecules sit inside it, how well the pose is resolved, and how close the molecule is to a known binder. A high score at Tanimoto 0.85 to JQ1 is expected, not news.

Then it captures why you picked it, in one tap. Best in its series, novel chemotype, balances the properties, covers a gap, control compound, cheap and quick to get, plus a free note.

![The step that opens when you star a molecule](screenshots/3-why-this-one.png)

### 4. Order list

The list as a reviewer sees it: grouped by series, each molecule carrying the reason it was picked, with a summary you can paste into a design review. In eight weeks, when the compounds arrive, you can still say why you spent the money.

![The order list, grouped by series with reasons](screenshots/4-order-list.png)

## What I would test with a chemist

I built this from Boltz's own documentation and public literature on BET inhibitors, not from sitting with users. These are the questions I cannot answer on my own.

- Is chemical series the right grouping, or do chemists cut this by binding mode, by vendor availability, or by something else?
- Is a ±0.04 band the honest width, and is a band more useful than a number, or does it just look like hedging?
- Does "why did you pick this?" feel like support or like paperwork? A reason you must give is a reason you will fake.
- Does the novelty label help, or does it push people toward novelty they cannot afford?

## About the data

**The molecules are synthetic.** I generated 1,001 of them from twelve chemotypes that are published BRD4 or BET binder scaffolds: triazolodiazepine, 3,5-dimethylisoxazole, quinolin-2-one, pyrrolopyridone and so on. Every SMILES string is checked by a parser, so the structures draw correctly, but none of them is a real catalogue compound and no score here is a measurement.

Properties such as MW, cLogP and TPSA come from a rough atom-count model, not from RDKit. They are good enough to show spread and to make the liability flags behave sensibly. They are not accurate.

I did this because the public sources I wanted, ChEMBL actives and the Enamine REAL catalogue, were not reachable from the machine I built this on. With a chemist's time, the right next step is to rebuild the set from ChEMBL BRD4 actives and real REAL Space IDs, which would make the novelty and availability numbers true.

To regenerate the data:

```bash
node scripts/generate-data.mjs
```

## Run it

```bash
npm install
npm run dev
```

## Built with

React, TypeScript and Vite. Structures drawn with [smiles-drawer](https://github.com/reymond-group/smilesDrawer). No design-token rules apply here, because the app deliberately looks like someone else's product.
