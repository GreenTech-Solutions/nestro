## [1.1.1](https://github.com/GreenTech-Solutions/nestro/compare/v1.1.0...v1.1.1) (2026-12-23)


### Bug Fixes

* **registry:** read publish times from the registry over HTTPS ([906a1d2](https://github.com/GreenTech-Solutions/nestro/commit/906a1d26ec47591a15483cd7bae44e27e62c13e8))
* **registry:** read the array npm 12 prints for package metadata ([330d9ef](https://github.com/GreenTech-Solutions/nestro/commit/330d9efafafa81cae88f47cf548acc6cb75c4aa0))
* **registry:** request the abbreviated document after a timeout ([ce7eb90](https://github.com/GreenTech-Solutions/nestro/commit/ce7eb90727bceffccacf658fa77a5e757a4c985f))

## [1.1.0](https://github.com/GreenTech-Solutions/nestro/compare/v1.0.3...v1.1.0) (2026-11-13)


### Features

* **audit:** filter vulnerable packages from the audit row ([9205a03](https://github.com/GreenTech-Solutions/nestro/commit/9205a03d5ca20fc41c3ef53aadeb15d90f0d4f82))
* **tree:** always show the filter and search rows ([480134f](https://github.com/GreenTech-Solutions/nestro/commit/480134fb31e48d555cbd5af52bd5997dc0f70d9e))
* **update:** show progress in the update check notification ([6de0ece](https://github.com/GreenTech-Solutions/nestro/commit/6de0ece73cadb37186fa90076062c261060b8845))

### Bug Fixes

* **registry:** expand bunfig.toml environment references like Bun ([65df637](https://github.com/GreenTech-Solutions/nestro/commit/65df63763dda9d4a64e2ba90480780fb7b615d64))
* **registry:** resolve a relative cafile from the package directory ([3f49a6c](https://github.com/GreenTech-Solutions/nestro/commit/3f49a6ce2ceb62befe48192a34c2a9b0acaaa07d))
* **tree:** mask credentials in dependency specs ([5b7ec80](https://github.com/GreenTech-Solutions/nestro/commit/5b7ec80449f1e02d29a750b7c10756564d87b47e))

### Performance

* **update:** fetch release dates in parallel within a project ([33251fc](https://github.com/GreenTech-Solutions/nestro/commit/33251fcc0e6d634b8af010de58c5d6927c8bb340))

## [1.0.3](https://github.com/GreenTech-Solutions/nestro/compare/v1.0.2...v1.0.3) (2026-11-11)


### Bug Fixes

* **audit:** order audit advisories by severity rank ([27a5186](https://github.com/GreenTech-Solutions/nestro/commit/27a5186883f673dd136be445afe0afdb09189b0e))
* **audit:** start package-manager shims through cmd.exe on Windows ([ea6c08f](https://github.com/GreenTech-Solutions/nestro/commit/ea6c08fb94b03b753b90ae52c388b8ef2c5d1feb))
* **clients:** accept only version, dist-tag, or workspace specs as version operands ([55bf68b](https://github.com/GreenTech-Solutions/nestro/commit/55bf68b0bf6531b202658156e6d93096095307f1))
* **clients:** pass the workspace-root flag when adding at a pnpm or Yarn Classic root ([5b414fb](https://github.com/GreenTech-Solutions/nestro/commit/5b414fbf7852aad44869a2045cb77a0e15b9f07d))
* **logger:** mask password and passwd values in log output ([ecbaf8b](https://github.com/GreenTech-Solutions/nestro/commit/ecbaf8b76a50e102127e8adead1d085f03c1cd91))
* **logging:** sanitize log, report and tree text with one shared sanitizer ([8621f55](https://github.com/GreenTech-Solutions/nestro/commit/8621f55e4ffd9a645381fd4eb38e09e7dfd86e27))
* **metadata:** validate package names and pass them after -- to metadata CLIs ([63c55a0](https://github.com/GreenTech-Solutions/nestro/commit/63c55a01c08f4b725815e8766b80390a4ab3c6bd))
* **npm-link:** validate and encode the package name in the npm URL ([76adc5e](https://github.com/GreenTech-Solutions/nestro/commit/76adc5ea1cde6d5bd86ae8d903531afb89495b61))
* **pin:** leave non-object dependency sections untouched in Pin All ([a237c60](https://github.com/GreenTech-Solutions/nestro/commit/a237c60d6824708d929d6112a5e97b75c8c3046a))
* **projects:** detect lockfiles by stat and key coordinator locks canonically ([2f54044](https://github.com/GreenTech-Solutions/nestro/commit/2f5404433610bf6c1897e12b167ece053e6fa5f3))
* **provider:** clear stale rows when a reload fails ([e5c0a1b](https://github.com/GreenTech-Solutions/nestro/commit/e5c0a1be76188de05390b5bad35591ece04dd7d3))
* **provider:** keep row capabilities valid across rebuilds that do not change the row ([dc4cd9e](https://github.com/GreenTech-Solutions/nestro/commit/dc4cd9e2eee7fab288f6a8f5fdc21c1d6d044e83))
* **provider:** run checks and audits after the current load ([c459254](https://github.com/GreenTech-Solutions/nestro/commit/c459254f0c4ed0149364a397911a19bb27ce4b8a))
* **registry:** expand environment references once with each format's own syntax ([8b8d7ba](https://github.com/GreenTech-Solutions/nestro/commit/8b8d7ba8dd3fd233b80fd4f0b22ec82083538ffd))
* **registry:** resolve a relative cafile against the config file that declares it ([c25994c](https://github.com/GreenTech-Solutions/nestro/commit/c25994ce91f0b0958398a661273bd9bb1bb73c8a))
* **status:** strip ANSI escapes in the status report regex ([db97820](https://github.com/GreenTech-Solutions/nestro/commit/db97820755411ea815d7e6793e2e49f9accd6f79))
* **tasks:** let a hung package manager task be cancelled ([2bff802](https://github.com/GreenTech-Solutions/nestro/commit/2bff8022a4d1d48a4dd8322f386bfa92042fefe7))
* **update:** report partial Update All failures and reload the tree ([f8e7327](https://github.com/GreenTech-Solutions/nestro/commit/f8e7327044e1c5db4aaa3d031d528b335379ec86))
* **versions:** parse versions and specs with one shared grammar ([0a5a10a](https://github.com/GreenTech-Solutions/nestro/commit/0a5a10a7f70eed4ce6ac6ca7d5106799b9e79e30))
* **watcher:** recognise own manifest writes by content ([d892cea](https://github.com/GreenTech-Solutions/nestro/commit/d892ceabafddf4a2cb03e3f736462ad877caa335))

### Performance

* **yarn:** resolve the Yarn family once per root within one operation ([8841ea6](https://github.com/GreenTech-Solutions/nestro/commit/8841ea671e400e617ac6ad61c67e0068e1158015))

### Maintenance

* **audit:** define audit severity order and masks once ([b18c269](https://github.com/GreenTech-Solutions/nestro/commit/b18c26913f2604bea5b4dd34646f0e67804d61bf))
* **audit:** share one audit outcome pipeline; clients parse only their schema ([cb287fe](https://github.com/GreenTech-Solutions/nestro/commit/cb287fe7f6de94a583417b87a7b2bc90e6baf5b5))
* **clients:** describe package managers in one shared table ([bdf9766](https://github.com/GreenTech-Solutions/nestro/commit/bdf9766afcf861dbe8d7cf714d9cd0c8fd403917))
* **clients:** drive every package manager through one client and argv builder ([c533122](https://github.com/GreenTech-Solutions/nestro/commit/c533122a00ffab623568b30c0b2d868a2962390c))
* **commands:** one manifest entry resolver ([5d14d96](https://github.com/GreenTech-Solutions/nestro/commit/5d14d9641d9b938a8f25cbc68b739259cfdd1e02))
* **commands:** one pipeline for row-mutating commands ([f5b7403](https://github.com/GreenTech-Solutions/nestro/commit/f5b7403afd57e7c2b31aaba40927036e10c02040))
* **config:** define extension timeouts and limits once in config ([d4b5f95](https://github.com/GreenTech-Solutions/nestro/commit/d4b5f951931eade5516b6f85fc80bcbb909808fc))
* **config:** read every nestro setting through one typed settings module ([3a92ea5](https://github.com/GreenTech-Solutions/nestro/commit/3a92ea58e42a6d463b0f4d39a4561a5f9a372a06))
* **deps:** bump @vscode/vsce to 4.1.0 ([cf12348](https://github.com/GreenTech-Solutions/nestro/commit/cf123483359f9eb6759901f824e5a695dd78b5fa))
* **deps:** bump transitive handlebars to 4.7.10 for critical advisories ([4664ca2](https://github.com/GreenTech-Solutions/nestro/commit/4664ca23470be0b69511592235c9a3633523e516))
* **lint:** cap file and function length with a shrink-only exception list ([de35653](https://github.com/GreenTech-Solutions/nestro/commit/de35653e7c5af16d1b952c3023a7dea5273c40fd))
* **lint:** drop the file and function length exceptions ([f7fe79a](https://github.com/GreenTech-Solutions/nestro/commit/f7fe79a8a3d936f360a3771d4e6247c9bcd56867))
* **manifest:** keep command, view and context-key ids in one registry ([b39dde1](https://github.com/GreenTech-Solutions/nestro/commit/b39dde13e8e452129472318568703e580dd42ffc))
* **metadata:** parse packuments once and share one CLI metadata adapter ([6bd446c](https://github.com/GreenTech-Solutions/nestro/commit/6bd446c56c8fa01bc380f17c83ef1674fb4a80f8))
* **process:** split the bounded process and metadata runners by concern ([02e90ff](https://github.com/GreenTech-Solutions/nestro/commit/02e90fff81c6363ff2d68bb522138211ac17069d))
* **provider:** move rows and identity keys into a row store ([dcdbd48](https://github.com/GreenTech-Solutions/nestro/commit/dcdbd48dc91ccc15d02b88b124c827c2c94e327c))
* **provider:** resolve workspace capabilities outside the provider ([6ca5157](https://github.com/GreenTech-Solutions/nestro/commit/6ca515701001883d4bc5cd00fa340763215854be))
* **registry:** split the registry client by responsibility ([50d3761](https://github.com/GreenTech-Solutions/nestro/commit/50d3761c469d06937751078826f3507b015b36ce))
* remove dead code and test-only exports ([5b7fe18](https://github.com/GreenTech-Solutions/nestro/commit/5b7fe18b609163fd69601e8d60e9aa3b52aa8ce5))
* **screenshots:** move the bundle hook and capture settings into files ([2f2260e](https://github.com/GreenTech-Solutions/nestro/commit/2f2260e343cff5dc878333b1caabee75a270809b))
* **shared:** add a shared guards layer and drop duplicate type guards ([fe61778](https://github.com/GreenTech-Solutions/nestro/commit/fe617785d63db77c03fbc88175edab8a3aa1a78f))
* **shared:** share file, hash, path and comparison helpers ([fbaa4b1](https://github.com/GreenTech-Solutions/nestro/commit/fbaa4b134c398d8eafeab58e45fec91ff36536bf))
* **tree:** one label builder and a smaller tree projection ([21f0d9d](https://github.com/GreenTech-Solutions/nestro/commit/21f0d9da3585133baf14ddf4b85f8fd476f9effb))
* **updates:** split the update check pipeline ([7d775cb](https://github.com/GreenTech-Solutions/nestro/commit/7d775cbd9d9d0ff09f7b5c667bb9ea865976f6ca))

## [1.0.2](https://github.com/GreenTech-Solutions/nestro/compare/v1.0.1...v1.0.2) (2026-10-05)


### Maintenance

* **deps:** refresh vulnerable transitive dependencies in the lockfile ([7cd625e](https://github.com/GreenTech-Solutions/nestro/commit/7cd625e30ee5b8afe3484070e81a8868984020b9))
* **deps:** update npm-check-updates and dev tooling within their majors ([ce93d44](https://github.com/GreenTech-Solutions/nestro/commit/ce93d44c3db575aadde857f577e2c2b84ced9a4b))

## [1.0.1](https://github.com/GreenTech-Solutions/nestro/compare/v1.0.0...v1.0.1) (2026-09-25)


### Bug Fixes

* **tree:** format the held-back date in package rows ([87f51ac](https://github.com/GreenTech-Solutions/nestro/commit/87f51ace507ae94d311aa3d8a37286bf684e15ba))

## [1.0.0](https://github.com/GreenTech-Solutions/nestro/compare/v0.4.2...v1.0.0) (2026-09-24)


### ⚠ BREAKING CHANGES

* **release:** `nestro.includePreReleases` now defaults to `false`, so update checks and the version picker only offer prerelease versions after you opt in.
* **release:** A new `nestro.minimumReleaseAgeDays` setting (default `7`) holds back releases younger than seven days: update checks offer the newest eligible version instead, and the version picker marks a held-back version and asks for confirmation before it is applied. Set it to `0` to disable the hold-back.
* **release:** Update Package, Pick Version..., Switch to dev/dep, Toggle version pin, Remove Package, Open on npmjs.com, and Copy Package Name no longer appear in the Command Palette; run them from a package row in the Nestro view. Update All, Run Install, Search Packages, Run Security Audit, and Pin All Versions still appear in the Command Palette, but only while they can actually run.
* **release:** Clear Search Query no longer appears in the Command Palette either; it is now in the Nestro view's overflow menu and is shown only while a search is active.
* **release:** Open on npmjs.com, Switch to dev/dep, Toggle version pin, and Remove Package no longer have inline buttons on a package row; open the row's context menu instead, where Toggle version pin appears only for a dependency whose version spec Nestro can rewrite.
* **release:** Run Install and Settings are no longer buttons in the Nestro view title bar; both moved into the view's overflow menu, and Run Install is shown there only when it can actually run.
* **release:** Nestro now declares that it does not support virtual workspaces, so it no longer loads in a virtual workspace such as a Remote Repositories window. It still runs in Remote SSH, Dev Containers, and WSL, where its file access and package-manager processes execute on the remote or container side rather than on the local client.
* **release:** The search and filter rows were removed from the package tree in favor of status rows, detailed failure output moved to dedicated Output channels, and the Marketplace category "Programming Languages" was dropped, leaving "Other" as the extension's only category.

### Features

* **accessibility:** describe package update states ([68e0fe5](https://github.com/GreenTech-Solutions/nestro/commit/68e0fe528449389303ce5dc5193e2be7a4d85799))
* **audit:** expose structured advisory reports ([b4d54b3](https://github.com/GreenTech-Solutions/nestro/commit/b4d54b380ad6add514c4af75fb4ef5e4837068d2))
* **localization:** add english message catalogs ([4465ef9](https://github.com/GreenTech-Solutions/nestro/commit/4465ef93f8f7828e826df01c7f4164c05c4f3e61))
* remove obsolete skills and update project learnings ([0915a4b](https://github.com/GreenTech-Solutions/nestro/commit/0915a4bb4842cd1dd61f00f1abc8b1985b46f21a))
* **updates:** enforce a release cooldown ([78d1c44](https://github.com/GreenTech-Solutions/nestro/commit/78d1c4407d4a903cdd5708130efe2facd6aaed46))
* **workspaces:** parallelize package project checks ([f003255](https://github.com/GreenTech-Solutions/nestro/commit/f003255be687d1d5305c7e8799ef353d435117a0))

### Bug Fixes

* **audit:** attribute npm audit v2 advisories to package rows ([12e377d](https://github.com/GreenTech-Solutions/nestro/commit/12e377d1a34a4b99d1e9e9d8f993857381fa9c60))
* **audit:** bound audit process execution ([e1e35a7](https://github.com/GreenTech-Solutions/nestro/commit/e1e35a7cfe2011c9be67533daacc51d1b4a01989))
* **audit:** ignore stale audit completions ([09a8ea8](https://github.com/GreenTech-Solutions/nestro/commit/09a8ea835f36a6a92e8cbb12605bbd72bfbe9301))
* **audit:** parse bun advisory results ([8f9c376](https://github.com/GreenTech-Solutions/nestro/commit/8f9c376a985f0f158e5f75f9d8d09122ad6cafa8))
* **audit:** require recognized audit results ([d177e01](https://github.com/GreenTech-Solutions/nestro/commit/d177e018273b786a35766ce67b588caf8d91be95))
* **audit:** resolve canonical package projects ([c4e5658](https://github.com/GreenTech-Solutions/nestro/commit/c4e5658745c6f66efb401fba888ff26bea9f9959))
* **audit:** support explicit yarn audit families ([bd0324e](https://github.com/GreenTech-Solutions/nestro/commit/bd0324e46741508dbed62ad8537fabe549355564))
* **clients:** validate package manager operands ([30c4eb0](https://github.com/GreenTech-Solutions/nestro/commit/30c4eb0147652d46da9f218377b83725c8d36273))
* **commands:** correct command palette visibility ([0e497ff](https://github.com/GreenTech-Solutions/nestro/commit/0e497ffc6306ae78fb1ae0f6eb0f4a1281d5772b))
* **commands:** validate current package identity ([cf03f15](https://github.com/GreenTech-Solutions/nestro/commit/cf03f15840ea0a5253176bd7c456b13e682f8c88))
* **debug:** point the launch configuration at the real bundle ([7606245](https://github.com/GreenTech-Solutions/nestro/commit/7606245c011875375c1a06c40449d6ac9007b9ae))
* **dependencies:** prevent switch target overwrites ([61cd9c7](https://github.com/GreenTech-Solutions/nestro/commit/61cd9c760d7e0d0890a5efff995cdd698fdd72cf))
* **filters:** reject unrecognized filter values ([5e4f1b6](https://github.com/GreenTech-Solutions/nestro/commit/5e4f1b66db93b3ae239de19e7fdf1db7d0e34949))
* **filters:** unify visible package counts ([028c2ec](https://github.com/GreenTech-Solutions/nestro/commit/028c2eceeac3bc64f0c9d9d3cfbf448f65037526))
* **install:** treat a cancelled package root pick as a cancel ([eab4dc9](https://github.com/GreenTech-Solutions/nestro/commit/eab4dc9167cde285d02dc9716d3b66eb01659e29))
* **logging:** sanitize extension diagnostics ([ea4411b](https://github.com/GreenTech-Solutions/nestro/commit/ea4411bcbdf437af54f6bbe82bc7d08733d5b887))
* **manifest:** declare workspace capabilities ([65e225e](https://github.com/GreenTech-Solutions/nestro/commit/65e225eb1c3ffba4b072be5fa429e39e63100f81))
* **operations:** serialize package project mutations ([5956d1e](https://github.com/GreenTech-Solutions/nestro/commit/5956d1e28ea87ebd374e09d8795c0ecd626278e4))
* **packaging:** enforce the vsix content allowlist ([158e011](https://github.com/GreenTech-Solutions/nestro/commit/158e0111dc24178412d5ac5cdeae5776191d5f7e))
* **picker:** format the held-back date ([95f68b1](https://github.com/GreenTech-Solutions/nestro/commit/95f68b1752875a8768f368a4f7c74c8f0839b4fd))
* **pinning:** make pin all atomic ([125a2a7](https://github.com/GreenTech-Solutions/nestro/commit/125a2a733fb6b8fa5c7641aba377f83787b9a892))
* **pinning:** preserve dependency spec semantics ([0665a7e](https://github.com/GreenTech-Solutions/nestro/commit/0665a7e9788ad93838fb80cbbfcaec9f2ffa1dc5))
* **provider:** ignore stale package loads ([8061ec2](https://github.com/GreenTech-Solutions/nestro/commit/8061ec2b52a7d9f469c13ea4aab5a5e5aa903439))
* **registry:** honor bun project configuration ([f50ffbe](https://github.com/GreenTech-Solutions/nestro/commit/f50ffbe6ecf23f795ee6d0ab01682c9570261a51))
* **registry:** honor npm project configuration ([6ce57f8](https://github.com/GreenTech-Solutions/nestro/commit/6ce57f8fd3e5ca5fa98b7540483e06abda4b56f7))
* **registry:** honor yarn project configuration ([ef67ef7](https://github.com/GreenTech-Solutions/nestro/commit/ef67ef742f1e5c813733f1c83ce9e7f56a2af668))
* **release:** add missing release rules for refactor and style types [skip ci] ([a988079](https://github.com/GreenTech-Solutions/nestro/commit/a988079022cf6d4ce6c9316806a6d18ed3c04d0c))
* **release:** align analyzed release types ([eec0afb](https://github.com/GreenTech-Solutions/nestro/commit/eec0afbe3d2358cd3229aa29c43df56aa82edb96))
* **test:** terminate tasks through the started execution ([206af74](https://github.com/GreenTech-Solutions/nestro/commit/206af74eda4987e464b47b0c6e6acaef56f7432c))
* **ui:** describe the running operation on a busy row ([e970548](https://github.com/GreenTech-Solutions/nestro/commit/e970548eff367d5a942932833fc9a35b1b070a51))
* **ui:** enable global actions only where they can run ([24af9c3](https://github.com/GreenTech-Solutions/nestro/commit/24af9c317d3b86cf601d7c8cf8b75f303f5e7641))
* **ui:** move detailed failures to output ([a826111](https://github.com/GreenTech-Solutions/nestro/commit/a826111fcee8beae7fb421c58b1489fa47483670))
* **ui:** show the active filter and search in the tree ([c9aee8e](https://github.com/GreenTech-Solutions/nestro/commit/c9aee8e315c27c44dbd592848653a1e51f083f30))
* **updates:** make prerelease updates opt in ([f4f85f0](https://github.com/GreenTech-Solutions/nestro/commit/f4f85f0fb0c4ea7d7852cb4d349599a03b2232fb))
* **updates:** reject stale update results ([3206b24](https://github.com/GreenTech-Solutions/nestro/commit/3206b24a0c844beb8877a0d6c371d61880d74efe))
* **workspaces:** disambiguate package root labels ([f1d217f](https://github.com/GreenTech-Solutions/nestro/commit/f1d217fc6c7e69d8880b28c0b710c71b0c5fcd4c))

### Maintenance

* **branding:** replace the marketplace icon ([59fb6c3](https://github.com/GreenTech-Solutions/nestro/commit/59fb6c32d808ac6abf18a9d01dfe122a1558535b))
* **deps:** patch brace expansion tooling ([034d3dd](https://github.com/GreenTech-Solutions/nestro/commit/034d3dd21a229eece5bce13313b8ef05af1ea6fc))
* **deps:** patch drifted tooling advisories ([ad66b06](https://github.com/GreenTech-Solutions/nestro/commit/ad66b069dea935517641fd8daeef41fe562fe998))
* **deps:** patch drifted tooling advisories ([b194e2b](https://github.com/GreenTech-Solutions/nestro/commit/b194e2b9206e3572f3eb4c6fa1d9fa17d31fd362))
* **deps:** patch redrifted tooling advisories ([e938d96](https://github.com/GreenTech-Solutions/nestro/commit/e938d9677841b6bb82aa695c38e00a9419dd1421))
* **deps:** patch release tooling advisories ([6f6b8d5](https://github.com/GreenTech-Solutions/nestro/commit/6f6b8d5acfc9c1430e5c8a9ccff9fe12ab9fa431))
* **deps:** patch vite tooling advisories ([6595acc](https://github.com/GreenTech-Solutions/nestro/commit/6595accbcc9cd1e552cfe68771d637cdb6088bd1))
* **deps:** remove the unused script runner ([51a6051](https://github.com/GreenTech-Solutions/nestro/commit/51a6051d37cac000ce7554a17a1cddcdbb2dcde1))
* **lint:** make validation non-mutating ([7defa20](https://github.com/GreenTech-Solutions/nestro/commit/7defa20d570e553ed275297b6e0f8225a8fe874c))
* **marketplace:** complete extension metadata ([7c51a8c](https://github.com/GreenTech-Solutions/nestro/commit/7c51a8c220232a42ef9bc42a361d4ea629cbc99a))
* **modules:** enforce selective barrel exports ([f72f19c](https://github.com/GreenTech-Solutions/nestro/commit/f72f19c4a7ad2e74d4b75752ee163d8cdd6bff76))
* **package:** rebaseline the vsix size budget ([1bc22a0](https://github.com/GreenTech-Solutions/nestro/commit/1bc22a002ea1c082dcbcf52862f4481f8afeba52))
* **packages:** separate transforms from file access ([8146af7](https://github.com/GreenTech-Solutions/nestro/commit/8146af7ae193ecc2a810ddd357f56eb1fa11da80))
* **package:** update ([e4a4d1d](https://github.com/GreenTech-Solutions/nestro/commit/e4a4d1de320d0e78106fde5077e6f016f59acfbd))
* **pnpm:** drop the stale script hook setting ([88db29b](https://github.com/GreenTech-Solutions/nestro/commit/88db29b915c1688e2a41fe715b781f39f0d9dc8b))
* **pnpm:** enable package signature verification ([e715f3e](https://github.com/GreenTech-Solutions/nestro/commit/e715f3e3f52471b5ccb62527c6d0cc7b07b3b0a1))
* **provider:** extract audit orchestration ([ce057b8](https://github.com/GreenTech-Solutions/nestro/commit/ce057b850dce88b5ae8716d6da1812c66b7c3621))
* **provider:** extract package loading ([e2e9e98](https://github.com/GreenTech-Solutions/nestro/commit/e2e9e987ac390daf620b45caf477790dd7af5eec))
* **provider:** extract update orchestration ([e9e81bf](https://github.com/GreenTech-Solutions/nestro/commit/e9e81bf535966af85b773dd8439c389e5b6aee14))
* **provider:** extract view projection ([e1ce2d0](https://github.com/GreenTech-Solutions/nestro/commit/e1ce2d05a26be2f386c2fe7f092458d2d3ce3133))
* **registry:** add metadata adapter contracts ([e2e4c40](https://github.com/GreenTech-Solutions/nestro/commit/e2e4c401617e54f91475c2bb3b52f18feb558463))
* **release:** declare the 1.0 stable baseline ([1ac1783](https://github.com/GreenTech-Solutions/nestro/commit/1ac178308caa036d5d0654cca22a94163e6b34ed))
* **tests:** shorten coverage threshold comments ([66b8aee](https://github.com/GreenTech-Solutions/nestro/commit/66b8aeea11d9bb17f7a0995c5b3de27a1e7b83e1))
* **types:** align node types with the extension host ([d01ca1b](https://github.com/GreenTech-Solutions/nestro/commit/d01ca1b48cffd71f896c4cdbe5948866fa18e782))
* **ui:** remove search and filter rows ([cc3b07b](https://github.com/GreenTech-Solutions/nestro/commit/cc3b07bd8ee29e1c05e76b7fde649d74904100e2))
* **ui:** simplify package row actions ([f40717f](https://github.com/GreenTech-Solutions/nestro/commit/f40717f0a8c244607e52177db5c6ca50e225999c))
* **ui:** simplify package view toolbar ([f575e36](https://github.com/GreenTech-Solutions/nestro/commit/f575e36808bb1a2db455059284aed7f4a8e727bd))

## [0.4.2](https://github.com/GreenTech-Solutions/nestro/compare/v0.4.1...v0.4.2) (2026-07-12)


### Bug Fixes

* **audit:** clarify incomplete audit status ([5311557](https://github.com/GreenTech-Solutions/nestro/commit/531155755cc3e82e92e89ed7dafdbc03029a91df))
* bound npm-check-updates runtime ([65ad990](https://github.com/GreenTech-Solutions/nestro/commit/65ad990f5c186e7644be023b8ee4523c23a3ba5b))
* **ci:** use portable package check ([0b33d8b](https://github.com/GreenTech-Solutions/nestro/commit/0b33d8b0075b558edfb1d1f421e8f1b1d9c6186e))
* **ci:** validate built extension package ([6916477](https://github.com/GreenTech-Solutions/nestro/commit/6916477507cffc6e70f852c0605009c7a42eea7e))
* keep partial multi-root audit results ([2765eef](https://github.com/GreenTech-Solutions/nestro/commit/2765eefd9a226fcf50fc9d36ccaea8299251f8f0))
* make deferred bulk updates atomic ([b1db636](https://github.com/GreenTech-Solutions/nestro/commit/b1db63636da1e9c79e61575e74034db4ed19c197))
* pin concrete workspace ranges ([afebddd](https://github.com/GreenTech-Solutions/nestro/commit/afebddd382ff5b20fae56af780d31cfaf0ef7773))
* preserve installing state across reloads ([e8aa93e](https://github.com/GreenTech-Solutions/nestro/commit/e8aa93ea2d831b369b667289eb9f715263a5d40d))
* **provider:** reconcile failed update state ([445b035](https://github.com/GreenTech-Solutions/nestro/commit/445b03590961a7fb87dc50e2ace987dbe5dbae41))
* report deferred rollback failures ([529b191](https://github.com/GreenTech-Solutions/nestro/commit/529b1917bfaa60407da5cba668ad07e661122c4a))
* surface package read failures ([7dc8498](https://github.com/GreenTech-Solutions/nestro/commit/7dc849813f15aba6ff15346fac7dade7eb5d6a05))
* update agent configuration synchronization instructions ([858d12d](https://github.com/GreenTech-Solutions/nestro/commit/858d12d8cbeb35376d2d39e793277670714b8d5b))

## [0.4.1](https://github.com/GreenTech-Solutions/nestro/compare/v0.4.0...v0.4.1) (2026-07-09)


### Bug Fixes

* **audit:** ignore concurrent audit runs ([b463fc8](https://github.com/GreenTech-Solutions/nestro/commit/b463fc8a442ff09397756136f7611cd2f6a08908))
* **clients:** detect package manager from workspace ancestors ([8081d4c](https://github.com/GreenTech-Solutions/nestro/commit/8081d4cb11dee28c3852092c428d05d2d0423812))
* **deps:** update dependency version in selected section ([6184fbb](https://github.com/GreenTech-Solutions/nestro/commit/6184fbbade0f394bdbc2eb6095f1a34d043f6ce5))
* **docs:** update extension patterns and agents documentation for workspace folder handling and task execution ([82abd9a](https://github.com/GreenTech-Solutions/nestro/commit/82abd9a56e450545076fbdf9fbd342985bb9cf55))
* ensure consistent newline at end of files across multiple source and test files ([da030bc](https://github.com/GreenTech-Solutions/nestro/commit/da030bc7e2ed2d942ef62cc6744ea38d55b25df2))
* **manifest:** declare filter commands ([9d3d59a](https://github.com/GreenTech-Solutions/nestro/commit/9d3d59a9604fb856ce3b60816d0b3a7289f6725d))
* **package-json:** preserve tab indentation ([9e70535](https://github.com/GreenTech-Solutions/nestro/commit/9e705359a8907640c7f7d1961357cc7a65dae674))
* **package-manager:** respect nearest marker precedence ([6c5b946](https://github.com/GreenTech-Solutions/nestro/commit/6c5b946534c0ab31662e0a360c6ffda765563e24))
* **package:** audit fixes ([746bd03](https://github.com/GreenTech-Solutions/nestro/commit/746bd03a87a13d8e337e0c08ad58abaca16cbc7a))
* **picker:** dispose version quick pick ([c838343](https://github.com/GreenTech-Solutions/nestro/commit/c838343fe30ce5c5432b74c124160ac05a1fffb7))
* **picker:** format workspace package labels by path segment ([ea17118](https://github.com/GreenTech-Solutions/nestro/commit/ea171188a23575b7c1b0814f5011160fb766196d))
* **pnpm:** remove unused tmp dependency from overrides ([c92d3b5](https://github.com/GreenTech-Solutions/nestro/commit/c92d3b5884421f9cf2047b0cc83111a89fd517e8))
* **provider:** ignore concurrent update checks ([6fef779](https://github.com/GreenTech-Solutions/nestro/commit/6fef779c27c20c1fa53d5f73b6c9eed8145191af))
* **provider:** include dependency section in package identity ([8e8c0d4](https://github.com/GreenTech-Solutions/nestro/commit/8e8c0d415913491ae9daab822a5d96dac80c9e65))
* **provider:** preserve live package state during update checks ([115e8fe](https://github.com/GreenTech-Solutions/nestro/commit/115e8fe4fd22381e3c02d82a2fee4e411124eb84))
* **provider:** refcount write suppression timers ([cd9537f](https://github.com/GreenTech-Solutions/nestro/commit/cd9537fdb6793d49c884b1fe31762517373783c5))
* **provider:** reset update debounce on cache invalidation ([1dd82d9](https://github.com/GreenTech-Solutions/nestro/commit/1dd82d9cc011042963aecd0b2a4b0ac8528b3a83))
* **provider:** target package mutations by file path ([239a801](https://github.com/GreenTech-Solutions/nestro/commit/239a801485a4e74b3b72aa91469e62e3a2e694c7))
* **registry:** reject non-success package metadata responses ([fb3acaf](https://github.com/GreenTech-Solutions/nestro/commit/fb3acaf4c3708c082a789e176f14ab144301a85e))
* **registry:** resolve npmrc from owning workspace ([210a10c](https://github.com/GreenTech-Solutions/nestro/commit/210a10cd5fcfac28802cca898f1771ecfd103207))
* **registry:** resolve package metadata registry from npmrc ([3352c69](https://github.com/GreenTech-Solutions/nestro/commit/3352c696f8d0d1026d4ef69033d0e51c89d072b1))
* **registry:** timeout and cap package metadata responses ([33437ce](https://github.com/GreenTech-Solutions/nestro/commit/33437ce81038172428838bd70ef6c9d672748c15))
* **tasks:** handle shell task completion during startup ([22c27df](https://github.com/GreenTech-Solutions/nestro/commit/22c27df7191e51e1afe5f61594c5059706d5aca6))
* **tasks:** quote package manager task arguments ([e3f1793](https://github.com/GreenTech-Solutions/nestro/commit/e3f1793780e4b076f5e8ee2db63d7eae6cd61309))
* **tasks:** surface failed install and remove tasks ([0f73a18](https://github.com/GreenTech-Solutions/nestro/commit/0f73a184a8beaf16782a04c077959b671b621230))
* update VS Code engine version to ^1.125.0 and add check:vsce script ([4ade89b](https://github.com/GreenTech-Solutions/nestro/commit/4ade89b351a6383b0d36d80b988e2d10242b71cc))
* **updates:** preserve valid update cache ([2d2dd2d](https://github.com/GreenTech-Solutions/nestro/commit/2d2dd2d276ca365bbc5ae2448a8bb6567ca4008c))
* **watcher:** route package deletes through debounced refresh ([ed4ffb9](https://github.com/GreenTech-Solutions/nestro/commit/ed4ffb90c2a400bbdc517fbb42c1d468a0916c42))
* **workspace:** refresh packages when folders change ([35cda83](https://github.com/GreenTech-Solutions/nestro/commit/35cda833f49de5d113fd58457774742834288401))

# [0.4.0](https://github.com/GreenTech-Solutions/nestro/compare/v0.3.0...v0.4.0) (2026-06-12)


### Bug Fixes

* show relative paths in package.json picker instead of absolute ([1300258](https://github.com/GreenTech-Solutions/nestro/commit/1300258c949af38ded1b377be45b199a665281bd))


### Features

* add checkUpdatesForceAlways setting to bypass debounce ([9e9c1af](https://github.com/GreenTech-Solutions/nestro/commit/9e9c1afb71994e81c674332ca4adf41b4725cd2f))
* add Pin All Versions command to advanced tools overflow menu ([09000e6](https://github.com/GreenTech-Solutions/nestro/commit/09000e61972217a5f5539de21b2f7ec2b8c47e36))
* toolbar cleanup, pin-version update preservation, forced re-check ([3c6f7a5](https://github.com/GreenTech-Solutions/nestro/commit/3c6f7a5f3d18108f882a2f65e406ca6ac38850ec))

# [0.3.0](https://github.com/GreenTech-Solutions/nestro/compare/v0.2.0...v0.3.0) (2026-06-12)


### Features

* add cache invalidation to command updates and sort workspace folders ([6834ff0](https://github.com/GreenTech-Solutions/nestro/commit/6834ff01634e5846ffedd7d8d875930f59556e3b))
* enhance package manager commands to support devDependencies ([efe24ee](https://github.com/GreenTech-Solutions/nestro/commit/efe24ee039384895fd1f2b4886d4fe40239a6b9f))

# [0.2.0](https://github.com/GreenTech-Solutions/nestro/compare/v0.1.1...v0.2.0) (2026-06-08)


### Bug Fixes

* keep dependency sections alphabetized ([7e4f50e](https://github.com/GreenTech-Solutions/nestro/commit/7e4f50eca2c7f9a3c70281cb28b4fd1b207d2328))
* show complete stable version list in picker ([4319ac1](https://github.com/GreenTech-Solutions/nestro/commit/4319ac1bb576e0413dd78550f6e2ca12e268bab2))


### Features

* add package removal command ([ca3515e](https://github.com/GreenTech-Solutions/nestro/commit/ca3515e89ab5097cc5c4eb2dee59df64e4caff90))
* add package search in sidebar ([a8e241a](https://github.com/GreenTech-Solutions/nestro/commit/a8e241ade554ef36c9e69ee9b7ad92143fdecf1f))
* **search:** add clear search query command ([cd7e7fb](https://github.com/GreenTech-Solutions/nestro/commit/cd7e7fbe549f0e02dfb38d71f82774a16afc6e8a))
* **search:** split search query into tree item ([9c5907c](https://github.com/GreenTech-Solutions/nestro/commit/9c5907ccd18b5662e02d3857ea96f9f2b20965fe))

## [0.1.1](https://github.com/GreenTech-Solutions/nestro/compare/v0.1.0...v0.1.1) (2026-05-29)

# [0.1.0](https://github.com/GreenTech-Solutions/nestro/compare/v0.0.1...v0.1.0) (2026-05-29)


### Bug Fixes

* correct typecheck script name in release workflow ([c73846b](https://github.com/GreenTech-Solutions/nestro/commit/c73846b43d9be4317be3e57a24e0f996b04e1982))
* don't show update arrow when latest equals current version ([b832977](https://github.com/GreenTech-Solutions/nestro/commit/b83297785b5a8ac82e6a848f110c3c2ebc290c51))
* surface load/update errors via showError instead of silencing ([77380b7](https://github.com/GreenTech-Solutions/nestro/commit/77380b7d3de1949ac1378fa93a43c30884bd52ad))


### Features

* add "Has Updates" filter to package filter bar ([99c005e](https://github.com/GreenTech-Solutions/nestro/commit/99c005edfe34a93b7ff037d00f2830a320122415))
* add check-updates command, settings, and startup config ([fd9801a](https://github.com/GreenTech-Solutions/nestro/commit/fd9801af81684078f91d2945b2f15fb92ce5b664))
* add default filter setting and update PackagesProvider to use it ([ad97a15](https://github.com/GreenTech-Solutions/nestro/commit/ad97a154483668d575e9282dae37a8052dae7cc1))
* add Nestro output channel for extension diagnostics ([6314500](https://github.com/GreenTech-Solutions/nestro/commit/6314500dc1d1a885e2b865362020699f85786254))
* add npm audit indicators ([b526f05](https://github.com/GreenTech-Solutions/nestro/commit/b526f0577cb3d339d7918ea9b250a99cef7921e1))
* add npm package context actions ([0ea3720](https://github.com/GreenTech-Solutions/nestro/commit/0ea3720a77e027fe113e6fc0dd4514f680b80cb6))
* add package update progress indication and spinner during installation ([ec0e61b](https://github.com/GreenTech-Solutions/nestro/commit/ec0e61b9a9b5379913c71006d197e6c26e0081e9))
* add package version picker ([4fd727b](https://github.com/GreenTech-Solutions/nestro/commit/4fd727b53884772ff58da6fd5734e8142d1fb42f))
* add packages tree view with refresh and update commands ([1e376a3](https://github.com/GreenTech-Solutions/nestro/commit/1e376a3b33d405f2a04b3544dcb8c7c9f0458e8b))
* add skills for package contribution, save learning, setup Caliber, and VS Code tree provider ([bf7d0b2](https://github.com/GreenTech-Solutions/nestro/commit/bf7d0b241614c0c102aabdfd14ffb734635561ee))
* cache package update checks ([e20ff4a](https://github.com/GreenTech-Solutions/nestro/commit/e20ff4a7bc82dfc65ddc56cd0d8bb327197dfa22))
* check updates client changed for NCU ([842ba40](https://github.com/GreenTech-Solutions/nestro/commit/842ba403d0c4aa1cfde315cd6f11e03f3c67e6ef))
* confirm bulk package updates ([7280e9b](https://github.com/GreenTech-Solutions/nestro/commit/7280e9be407bc678e8f337890719cebe70b643ae))
* enhance package management features ([6564836](https://github.com/GreenTech-Solutions/nestro/commit/656483655d396a6e1601ba5eb742952aea0a289a))
* group packages by dependencies and dev dependencies ([1ff9e80](https://github.com/GreenTech-Solutions/nestro/commit/1ff9e80c4807bac02ff518b1a62675f8da9a6fa7))
* implement custom yarn audit parser and support legacy npm audit JSON formats with improved logger methods. ([cba3459](https://github.com/GreenTech-Solutions/nestro/commit/cba3459b6b7c09b0e03619aafad8093b35cdf538))
* implement deferred package updates and new commands for installation ([4814341](https://github.com/GreenTech-Solutions/nestro/commit/4814341c4956ea4c2f357254f2342f3ddc120d5f))
* Implement native TreeView controls and filter management ([4eeb9af](https://github.com/GreenTech-Solutions/nestro/commit/4eeb9afec2d948ed4060df04792af49284f633cc))
* publish initial 0.0.1 release, update README documentation with screenshots, and add extension category ([0382add](https://github.com/GreenTech-Solutions/nestro/commit/0382adda7d31537378522c71537785dee9805bea))
* refine package update filters ([6a9ccb2](https://github.com/GreenTech-Solutions/nestro/commit/6a9ccb2bbd0672265fa092a9d2e88301028a0f1e))
* refresh package row after update and show empty-state messages ([d426788](https://github.com/GreenTech-Solutions/nestro/commit/d4267885f835adb84eeb42ac8d00f2aa95beed36))
* support monorepo package files ([f397ab1](https://github.com/GreenTech-Solutions/nestro/commit/f397ab1ad97c155aa38f5a5eb02161cf1b3605b1))
* update Caliber command paths and enhance documentation ([056de87](https://github.com/GreenTech-Solutions/nestro/commit/056de87074127ed6401ef50b70cac023189f0b15))
* update documentation to include WorkspaceFolderItem and client structure ([622f0ce](https://github.com/GreenTech-Solutions/nestro/commit/622f0ce57e60412d240b483a5941f0ec3605d71a))
