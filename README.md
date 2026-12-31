# HexaMol · From Molecule to Medicine

An explanatory static website that walks through the path from a candidate molecule, to cell-level model predictions, to experimental validation, and labels what kind of thing each step produces: measured data, calculated value, model prediction, or experimental result.

- Plain web pages. No backend, no accounts, no user data collected. The site does not run any prediction model for you.
- The Screening page (`screening.html`) is a copy of the MoleculeLab Molecular Screening page. Its browser calls Open Targets and ChEMBL directly, so the words searched are visible to those services. RDKit runs locally (`vendor/rdkit/`, BSD-3-Clause). Keep the two copies in step by hand. Its saved library uses its own storage key (`hexamol-library`).
- The Structure page (`structure.html`) sends a UniProt accession to AlphaFold DB (CC BY 4.0) and RCSB PDB and shows the returned structures in a local 3Dmol.js viewer (`vendor/3dmol/`, BSD-3-Clause). Predictions and experimental structures are labelled separately.
- Fonts (Space Grotesk, JetBrains Mono; SIL OFL 1.1) are served from `vendor/fonts/`, so nothing is loaded from other hosts.
- Work in progress. The site is written in English only for now.
- The only thing that sends data is the optional feedback form, and only when a visitor presses Send. It passes the typed message through the form service Web3Forms to the contact mailbox below.
- Nothing on the site is medical advice, an experimental protocol, or a recommendation of any drug. Model outputs are always labelled as predictions.
- Planning notes are kept outside this repository.

Contact: moleculelab.contact@gmail.com

All rights reserved. The repository is public for viewing only; do not copy or republish without permission.
