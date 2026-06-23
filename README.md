# JobAgent Firefox Filter Extension

This Firefox extension hides irrelevant jobs on `jobagent.ch` based on keyword exclusions defined in `config.json`.

## How it works

The extension scans each job item on the page and reads:

- job title from `.jobtitle`
- company name from `.company`

A job is hidden when **at least one** exclusion keyword matches either field:

- `jobtitle_exclude` keywords are matched against the job title
- `company_exclude` keywords are matched against the company
- matching is case-insensitive
- partial matches are allowed (substring match)

The toolbar popup includes:

- **Filter**: applies filtering on the current page
- **Undo**: restores all jobs
- stats showing:
  - total jobs on the original page
  - total jobs after filtering

## Configuration

Edit `config.json`:

```json
{
  "jobtitle_exclude": ["machinenbau"],
  "company_exclude": ["Adecco"]
}
```

## Installation (temporary add-on in Firefox)

1. Open Firefox and go to `about:debugging`.
2. Click **This Firefox**.
3. Click **Load Temporary Add-on...**.
4. Select the `manifest.json` file from this folder.
5. Open a `jobagent.ch` results page and use the toolbar icon.

## Project files

- `manifest.json` - extension manifest (MV3)
- `content.js` - filtering logic on jobagent pages
- `popup/popup.html` - popup UI
- `popup/popup.css` - popup styling
- `popup/popup.js` - popup behavior
- `icons/filter.svg` - toolbar icon
- `config.json` - exclusion keywords
