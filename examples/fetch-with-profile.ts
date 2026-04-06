import { createChromeProfileFetch } from '../src/index.js';

async function main() {
  const chromeFetch = createChromeProfileFetch({
    profilePath: '/Users/your-user/Library/Application Support/Google/Chrome/Default'
  });

  const response = await chromeFetch('https://example.com/account');
  console.log(await response.text());
}

void main();
