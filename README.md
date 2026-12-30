# stock-count

Compares what the system says is on the shelf with what was actually counted.

## Use

    node src/cli.js data/system.json data/count.json

`system.json` is the stock list (sku, name, bin, qty, unitCost in pence, and
`discontinued` where it applies). `count.json` is what came off the scanners:
one entry per scan, so the same sku can appear several times and gets added up.

The report lists every sku where the two disagree, worst value first.
Discontinued skus are left out, and scanning one is not reported as unknown.

Add `--recount` for a list of bins to check again, or `--csv` for the spreadsheet.

## Tests

    npm test
