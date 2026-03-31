const fs = require('fs');
const path = require('path');

const roots = ['apps', 'packages'];

const hasWorkspacePackage = roots.some((root) => {
  if (!fs.existsSync(root)) {
    return false;
  }

  return fs.readdirSync(root).some((entry) =>
    fs.existsSync(path.join(root, entry, 'package.json'))
  );
});

if (!hasWorkspacePackage) {
  console.error('Workspace packages are not present yet. Add packages under apps/* or packages/* before running tests.');
  process.exit(1);
}
