# Custom domain: ancientromania.eu.org

- Requested at https://nic.eu.org on 7 December 2026.
- Request number: **20261207200628-arf-10247**
- Status: all checks passed, waiting for eu.org's manual approval (days to weeks; an email comes when approved).
- DNS host: deSEC (https://desec.io), name servers `ns1.desec.io` and `ns2.desec.org`.
- Records at deSEC:
  - `A` for the domain itself: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 (GitHub Pages)
  - `CNAME` for `www`: `rsavutiu.github.io.`

After approval: the build writes `dist/CNAME`, `homepage` in `package.json` becomes `https://ancientromania.eu.org/`, and the repository's Pages settings get the custom domain and "Enforce HTTPS". Do not do this before approval.
