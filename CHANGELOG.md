# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.22.0](https://github.com/dmnktoe/httpjpg/compare/v2.21.0...v2.22.0) (2026-12-29)


### Added

* **ui:** link whole work cards and add an index view to work lists ([#790](https://github.com/dmnktoe/httpjpg/issues/790)) ([547c2f4](https://github.com/dmnktoe/httpjpg/commit/547c2f4e1a1d05ce972ac0ab7a105ee47b072cbf))

## [2.21.0](https://github.com/dmnktoe/httpjpg/compare/v2.20.0...v2.21.0) (2026-12-29)


### Added

* **portfolio:** show recent work as one list in the header ([#788](https://github.com/dmnktoe/httpjpg/issues/788)) ([81df9c3](https://github.com/dmnktoe/httpjpg/commit/81df9c32ced14f0ed37f1d4f121a627e38610e73))


### Fixed

* **portfolio:** show published works in the header without a deploy ([#780](https://github.com/dmnktoe/httpjpg/issues/780)) ([41af5a5](https://github.com/dmnktoe/httpjpg/commit/41af5a5a3c2d21703ca118c2c4c48e42039adcfe))
* **portfolio:** stay at the anchor a link points to ([#783](https://github.com/dmnktoe/httpjpg/issues/783)) ([652d0e7](https://github.com/dmnktoe/httpjpg/commit/652d0e7d66616a7971d267331b6ae0ebf9d867e1))
* **storyblok-ui:** announce an icon's label to screen readers ([#786](https://github.com/dmnktoe/httpjpg/issues/786)) ([1fc9ed0](https://github.com/dmnktoe/httpjpg/commit/1fc9ed022407a7cab09ae61be265957033cabd0b))
* **storyblok-ui:** read number and unset fields the way storyblok sends them ([#781](https://github.com/dmnktoe/httpjpg/issues/781)) ([f9f4741](https://github.com/dmnktoe/httpjpg/commit/f9f4741c0dc596aa469e6ecd031646d661f791c0))
* **storyblok:** keep mailto and the anchor of rich text links ([#782](https://github.com/dmnktoe/httpjpg/issues/782)) ([59743eb](https://github.com/dmnktoe/httpjpg/commit/59743eb308f0d2847b2a08cafba8f3140a0e0780))
* **storyblok:** start a rich text list at the number the editor gave it ([#785](https://github.com/dmnktoe/httpjpg/issues/785)) ([b261552](https://github.com/dmnktoe/httpjpg/commit/b2615527d5030729bb2fa2086bc9c451e5183ecf))
* **ui:** keep shift+tab inside the lightbox right after it opens ([#784](https://github.com/dmnktoe/httpjpg/issues/784)) ([5487650](https://github.com/dmnktoe/httpjpg/commit/5487650b581f5afd1c395422555312435b66743c))
* **ui:** keep the natural height of lazy images without a fixed ratio ([#776](https://github.com/dmnktoe/httpjpg/issues/776)) ([e2cc71d](https://github.com/dmnktoe/httpjpg/commit/e2cc71dc91dc65b9ac15bae5ea90cc80b9f4141b))


### Changed

* weekly cleanup for blok lightbox wiring, step input, and story content guards ([#787](https://github.com/dmnktoe/httpjpg/issues/787)) ([e9af35f](https://github.com/dmnktoe/httpjpg/commit/e9af35ff563898992c1b8d48a8e35442798026d6))


### Dependencies

* update dev dependencies ([#778](https://github.com/dmnktoe/httpjpg/issues/778)) ([5fa4756](https://github.com/dmnktoe/httpjpg/commit/5fa47561bb0969978005a97b4407ea2c30498e2f))
* update production dependencies ([#779](https://github.com/dmnktoe/httpjpg/issues/779)) ([6411f77](https://github.com/dmnktoe/httpjpg/commit/6411f77e413bc54c602c2bca905fefcfe4998f74))

## [2.20.0](https://github.com/dmnktoe/httpjpg/compare/v2.19.3...v2.20.0) (2026-12-24)


### Added

* **portfolio:** add a listenbrainz jukebox to the dock ([#732](https://github.com/dmnktoe/httpjpg/issues/732)) ([2fbf910](https://github.com/dmnktoe/httpjpg/commit/2fbf910d42c4ae4f6322d7f0fee2ec3b07400be8))
* **portfolio:** add a spotify line to the footer ([#734](https://github.com/dmnktoe/httpjpg/issues/734)) ([a81db9d](https://github.com/dmnktoe/httpjpg/commit/a81db9d8f40b6babd1146000c9499669ef3f5375))
* **portfolio:** add minimize all to the dock and polish the dock widgets ([#731](https://github.com/dmnktoe/httpjpg/issues/731)) ([bbad3c3](https://github.com/dmnktoe/httpjpg/commit/bbad3c33ccab1e4fa35ea6486be9e4e7884d6dc4))
* **portfolio:** open a source's dock window from its footer line ([#735](https://github.com/dmnktoe/httpjpg/issues/735)) ([7d1f86a](https://github.com/dmnktoe/httpjpg/commit/7d1f86a1f2fa353b283d4c5f4ff0bfa9cfe620c4))
* **portfolio:** serve the spotify line as its own route ([#745](https://github.com/dmnktoe/httpjpg/issues/745)) ([e9285f0](https://github.com/dmnktoe/httpjpg/commit/e9285f0f788218f877f200aaa04e43adf2cc2d84))


### Fixed

* close the open items from the weekly cleanup ([#754](https://github.com/dmnktoe/httpjpg/issues/754)) ([6e399cb](https://github.com/dmnktoe/httpjpg/commit/6e399cb2bbe640a6348b9b128edc5593d627a09a))
* make the activity dial in the dock readable ([#759](https://github.com/dmnktoe/httpjpg/issues/759)) ([533ddad](https://github.com/dmnktoe/httpjpg/commit/533ddad65dad637e34334b6b7267e89a609434a9))
* **portfolio:** count the folded footer lines only once they have loaded ([#751](https://github.com/dmnktoe/httpjpg/issues/751)) ([bc543b6](https://github.com/dmnktoe/httpjpg/commit/bc543b6bea5e2ee5f3cd1a008d1f30a650409641))
* **portfolio:** drop a work page's theme on the cookie policy and the 404 ([#741](https://github.com/dmnktoe/httpjpg/issues/741)) ([3659a4b](https://github.com/dmnktoe/httpjpg/commit/3659a4bcb2f39fd345dc02c83ca2f0915390832f))
* **portfolio:** keep the build badge's deploy age current ([#742](https://github.com/dmnktoe/httpjpg/issues/742)) ([c4af7a5](https://github.com/dmnktoe/httpjpg/commit/c4af7a539710c7e8f3caf082514db84382848a4e))
* **portfolio:** keep the listenbrainz line through its browser check ([#730](https://github.com/dmnktoe/httpjpg/issues/730)) ([12cc38d](https://github.com/dmnktoe/httpjpg/commit/12cc38d3e2e2cf1d3d7cca91dabf24a43da9c269))
* **portfolio:** load a widget whose tab opens in the background ([#740](https://github.com/dmnktoe/httpjpg/issues/740)) ([093ad30](https://github.com/dmnktoe/httpjpg/commit/093ad30ccdfdfb3f2511a6d1d4b12ea307528529))
* **portfolio:** load no umami script for a visitor who rejected analytics ([#739](https://github.com/dmnktoe/httpjpg/issues/739)) ([53120ec](https://github.com/dmnktoe/httpjpg/commit/53120ecec21bb31ee76bdd4d244eda1053c30146))
* **portfolio:** stop waiting for a spotify or font host that hangs ([#773](https://github.com/dmnktoe/httpjpg/issues/773)) ([8f27517](https://github.com/dmnktoe/httpjpg/commit/8f27517ee05470b194968d928a9b3d6206e3222f))
* **portfolio:** tell an unreachable psn apart from a rejected npsso ([#743](https://github.com/dmnktoe/httpjpg/issues/743)) ([51b7eaf](https://github.com/dmnktoe/httpjpg/commit/51b7eaf51dbe13a8e4b082ff15cbcb8a50f0e0f6))
* **ui:** embed the youtube, vimeo and spotify links people share ([#769](https://github.com/dmnktoe/httpjpg/issues/769)) ([78f4715](https://github.com/dmnktoe/httpjpg/commit/78f47152c83f1670e0ac858d05598b22f75ff935))
* **ui:** follow internal image, badge and userbar links without a reload ([#768](https://github.com/dmnktoe/httpjpg/issues/768)) ([036840e](https://github.com/dmnktoe/httpjpg/commit/036840e8ee7919c4437eeef0933a63cea5189784))
* **ui:** keep a lightbox video's sliders from turning the page ([#767](https://github.com/dmnktoe/httpjpg/issues/767)) ([2b19aa8](https://github.com/dmnktoe/httpjpg/commit/2b19aa87dccf758ac65f24579e674a16f344d95f))
* **ui:** keep the focus while flipping records and films ([#771](https://github.com/dmnktoe/httpjpg/issues/771)) ([dcccf56](https://github.com/dmnktoe/httpjpg/commit/dcccf56b72283a4b811dbc99a02d809d3a3410f0))
* **ui:** loop a youtube video that is set to loop ([#770](https://github.com/dmnktoe/httpjpg/issues/770)) ([2749ce6](https://github.com/dmnktoe/httpjpg/commit/2749ce60faa2a771bc1054432ab9cefb3257dbe7))
* **ui:** restore missing component styles ([#766](https://github.com/dmnktoe/httpjpg/issues/766)) ([570c17c](https://github.com/dmnktoe/httpjpg/commit/570c17cf80df7ebae3a193ddce9ca609f718f6ee))
* **ui:** show the video controls while the keyboard is in them ([#772](https://github.com/dmnktoe/httpjpg/issues/772)) ([6bf246d](https://github.com/dmnktoe/httpjpg/commit/6bf246dc8dbd3eb1c1e5de8cdb95d8c5c6b5565f))


### Changed

* **portfolio:** give every widget route its switch and its cached reader ([#746](https://github.com/dmnktoe/httpjpg/issues/746)) ([8a827e6](https://github.com/dmnktoe/httpjpg/commit/8a827e6b98cf73ff3ad2f359beaf9751bc60c4c7))
* **portfolio:** pair the footer and dock switches and read the weather once ([#733](https://github.com/dmnktoe/httpjpg/issues/733)) ([56a0ece](https://github.com/dmnktoe/httpjpg/commit/56a0ece66961da95cf1e217d6ae29559d7a3625b))
* weekly cleanup for header links, audio rows, and asset dimension helpers ([#774](https://github.com/dmnktoe/httpjpg/issues/774)) ([b22f560](https://github.com/dmnktoe/httpjpg/commit/b22f5605a395cf83bba2793c2ccd551307178dcd))
* weekly cleanup for studio push panel, shared widget helpers, and component dead code ([#744](https://github.com/dmnktoe/httpjpg/issues/744)) ([f915057](https://github.com/dmnktoe/httpjpg/commit/f915057cd2148099f516c63f5c117663d14f24f8))


### Performance

* faster hero LCP, a lighter dock and a quiet idle page ([#755](https://github.com/dmnktoe/httpjpg/issues/755)) ([72dc753](https://github.com/dmnktoe/httpjpg/commit/72dc7530896ff706d03cee77f3da32e684ad8b50))
* keep Sentry Replay and the floating widgets off phones ([#758](https://github.com/dmnktoe/httpjpg/issues/758)) ([1f30b5c](https://github.com/dmnktoe/httpjpg/commit/1f30b5c2e44d459b54c1df24219c15773c8a303f))
* show the home hero from the first paint ([#760](https://github.com/dmnktoe/httpjpg/issues/760)) ([8a435ba](https://github.com/dmnktoe/httpjpg/commit/8a435ba1884e985a6b3805331df8c7d5adc1261c))
* **ui:** lazy dock measuring and auto sizes for lazy images ([#761](https://github.com/dmnktoe/httpjpg/issues/761)) ([218c453](https://github.com/dmnktoe/httpjpg/commit/218c453ffcee454c60c19a20acef7f8d66835391))


### Tooling

* stub pointer capture, which jsdom 31.2 refuses for a synthetic pointer ([#749](https://github.com/dmnktoe/httpjpg/issues/749)) ([cbf9a75](https://github.com/dmnktoe/httpjpg/commit/cbf9a7519c7c54749c32688c289afad067952ec4))


### Dependencies

* lock file maintenance ([#729](https://github.com/dmnktoe/httpjpg/issues/729)) ([91b27f4](https://github.com/dmnktoe/httpjpg/commit/91b27f4f5c99b2d8903e3125e40a51ee8afd7d5a))
* lock file maintenance ([#765](https://github.com/dmnktoe/httpjpg/issues/765)) ([1def930](https://github.com/dmnktoe/httpjpg/commit/1def930b3cbf6fecddc48217fdf1055f3224f89c))
* update chromaui/action action to v19 ([#737](https://github.com/dmnktoe/httpjpg/issues/737)) ([c4d1f1c](https://github.com/dmnktoe/httpjpg/commit/c4d1f1c3dcc83a464825a3832d5643eefcc84c12))
* update dependency @hookform/resolvers to ^7.0.15 ([#750](https://github.com/dmnktoe/httpjpg/issues/750)) ([dc40413](https://github.com/dmnktoe/httpjpg/commit/dc40413d4177673731c6a3f9ad5e9cfdd42216b8))
* update dependency @hookform/resolvers to ^7.0.16 ([#753](https://github.com/dmnktoe/httpjpg/issues/753)) ([04efac7](https://github.com/dmnktoe/httpjpg/commit/04efac79a2f09fb84a755dfd2ba5dc0b3fd6fd97))
* update dependency @storyblok/schema to v1 ([#738](https://github.com/dmnktoe/httpjpg/issues/738)) ([c48d778](https://github.com/dmnktoe/httpjpg/commit/c48d778ab935af238be97f9d74b342774cd771f6))
* update dependency chromatic to v19 ([#763](https://github.com/dmnktoe/httpjpg/issues/763)) ([2dbe624](https://github.com/dmnktoe/httpjpg/commit/2dbe624f83ecd4f2a7eec952b939e5faa6ef26a9))
* update dependency react-draggable to v5 ([#764](https://github.com/dmnktoe/httpjpg/issues/764)) ([d1a4b7e](https://github.com/dmnktoe/httpjpg/commit/d1a4b7e55070ae3eca76605a7d8270a6bac9846e))
* update dev dependencies ([#726](https://github.com/dmnktoe/httpjpg/issues/726)) ([82497bb](https://github.com/dmnktoe/httpjpg/commit/82497bba6d0e21b0f61e737e34b3f0665a938fe4))
* update dev dependencies ([#752](https://github.com/dmnktoe/httpjpg/issues/752)) ([15aad9a](https://github.com/dmnktoe/httpjpg/commit/15aad9ae16caff9ea4b628264f3d3a29c27941e8))
* update dev dependencies ([#757](https://github.com/dmnktoe/httpjpg/issues/757)) ([b6a64c5](https://github.com/dmnktoe/httpjpg/commit/b6a64c5d62214ff61a56e106a372d9a1e7cd5371))
* update github actions ([#756](https://github.com/dmnktoe/httpjpg/issues/756)) ([711967f](https://github.com/dmnktoe/httpjpg/commit/711967f97c5db3acfceb698f364bd93ac4ce3ef2))
* update googleapis/release-please-action action to v5.0.3 ([#736](https://github.com/dmnktoe/httpjpg/issues/736)) ([97c3b25](https://github.com/dmnktoe/httpjpg/commit/97c3b25cb7bcba9011cead0ae88f1a589b160d81))
* update node.js to v26.15.1 ([#748](https://github.com/dmnktoe/httpjpg/issues/748)) ([36dbe49](https://github.com/dmnktoe/httpjpg/commit/36dbe4936959e83097ad0f2391de34b57dd80fe6))
* update pnpm to v11.29.1 ([#728](https://github.com/dmnktoe/httpjpg/issues/728)) ([5f9dce7](https://github.com/dmnktoe/httpjpg/commit/5f9dce746c2b0bbc6d6d0c6db45d6e62a9ab8e59))
* update production dependencies ([#727](https://github.com/dmnktoe/httpjpg/issues/727)) ([cd784f2](https://github.com/dmnktoe/httpjpg/commit/cd784f214dca4cf5b6c192766736aec2554fe58b))
* update production dependencies ([#762](https://github.com/dmnktoe/httpjpg/issues/762)) ([7722bca](https://github.com/dmnktoe/httpjpg/commit/7722bca5de60fb8fc4c7d2f50dc273ef12354d67))
* update react + next ([#717](https://github.com/dmnktoe/httpjpg/issues/717)) ([296f214](https://github.com/dmnktoe/httpjpg/commit/296f214a73a1060524befc85fcfe2ae4a4ab2401))

## [2.19.3](https://github.com/dmnktoe/httpjpg/compare/v2.19.2...v2.19.3) (2026-12-11)


### Dependencies

* update dev dependencies ([#724](https://github.com/dmnktoe/httpjpg/issues/724)) ([257837b](https://github.com/dmnktoe/httpjpg/commit/257837bbc0e0c07e08d0fbc87906118638491b63))

## [2.19.2](https://github.com/dmnktoe/httpjpg/compare/v2.19.1...v2.19.2) (2026-12-11)


### Fixed

* **portfolio:** put the 404 screen in a container ([#722](https://github.com/dmnktoe/httpjpg/issues/722)) ([45f1dce](https://github.com/dmnktoe/httpjpg/commit/45f1dce35984837740a3e8c930b7ee955b2daff4))

## [2.19.1](https://github.com/dmnktoe/httpjpg/compare/v2.19.0...v2.19.1) (2026-12-11)


### Tooling

* **ci:** move sourcemap and release uploads to the sentry cli v4 ([#720](https://github.com/dmnktoe/httpjpg/issues/720)) ([4f75c4d](https://github.com/dmnktoe/httpjpg/commit/4f75c4deb14a9dad259f4221efe10548c0e24ca4))


### Dependencies

* update dependency @storyblok/react to ^8.1.1 ([#719](https://github.com/dmnktoe/httpjpg/issues/719)) ([d77e93b](https://github.com/dmnktoe/httpjpg/commit/d77e93bd4223b0d206e80342de7289e3389ac180))

## [2.19.0](https://github.com/dmnktoe/httpjpg/compare/v2.18.2...v2.19.0) (2026-12-11)


### Added

* **portfolio:** look up listenbrainz covers by name with a user token ([#716](https://github.com/dmnktoe/httpjpg/issues/716)) ([aead091](https://github.com/dmnktoe/httpjpg/commit/aead0919f0f41d868d5fdec9be3ccbf90267a659))
* **portfolio:** storyblok 8 with a server-rendered live preview and less client js ([#705](https://github.com/dmnktoe/httpjpg/issues/705)) ([6aee134](https://github.com/dmnktoe/httpjpg/commit/6aee134342e522ce45751e690944868f9770e84d))


### Fixed

* **portfolio:** ask for the request before llms.txt reads its index ([#709](https://github.com/dmnktoe/httpjpg/issues/709)) ([efee275](https://github.com/dmnktoe/httpjpg/commit/efee27527847144102bb6c7a204e71294d735af1))
* **portfolio:** hold a failed cloudflare or listenbrainz stats read for a minute ([#711](https://github.com/dmnktoe/httpjpg/issues/711)) ([1661491](https://github.com/dmnktoe/httpjpg/commit/166149193ef4563ca23177c964b3836c8d9c00ea))
* **portfolio:** tell a refused storyblok token apart from an outage ([#708](https://github.com/dmnktoe/httpjpg/issues/708)) ([dbc6fb8](https://github.com/dmnktoe/httpjpg/commit/dbc6fb8447372d5194c84a4cf2cce01c28e7db04))


### Changed

* weekly cleanup for search helpers, studio grid export, and agents drift ([#712](https://github.com/dmnktoe/httpjpg/issues/712)) ([a197880](https://github.com/dmnktoe/httpjpg/commit/a197880c9aea06b06d40719a311657ffe71cbc25))


### Dependencies

* update dependency motion to v15 ([#694](https://github.com/dmnktoe/httpjpg/issues/694)) ([bc0a320](https://github.com/dmnktoe/httpjpg/commit/bc0a320ce1cce2e7fb738d7b67fd81b52bd7f7ef))
* update dev dependencies ([#703](https://github.com/dmnktoe/httpjpg/issues/703)) ([7f4e68e](https://github.com/dmnktoe/httpjpg/commit/7f4e68e8e7aead19802b77e3da9f52b499acf1db))

## [2.18.2](https://github.com/dmnktoe/httpjpg/compare/v2.18.1...v2.18.2) (2026-12-11)


### Fixed

* **portfolio:** show a reopened search as searching, not as no matches ([#710](https://github.com/dmnktoe/httpjpg/issues/710)) ([5dc07fd](https://github.com/dmnktoe/httpjpg/commit/5dc07fde439bf0f9703501e91231a0a8fee17fc2))
* **portfolio:** show the cover of what is playing on listenbrainz ([#715](https://github.com/dmnktoe/httpjpg/issues/715)) ([c831b4c](https://github.com/dmnktoe/httpjpg/commit/c831b4c05c0ccb3ba3c0a513352416ccdc2823d0))


### Dependencies

* **storybook:** storybook 11 with typed csf 4 stories ([#707](https://github.com/dmnktoe/httpjpg/issues/707)) ([a16245c](https://github.com/dmnktoe/httpjpg/commit/a16245cb81c861f9ea8f3d895ff874af940d2754))
* update dependency @sentry/nextjs to ^11.24.0 ([#713](https://github.com/dmnktoe/httpjpg/issues/713)) ([c2f2ecf](https://github.com/dmnktoe/httpjpg/commit/c2f2ecf8dac45f94b09391c652a1251889959d89))
* update dependency next to ^16.5.0 ([#692](https://github.com/dmnktoe/httpjpg/issues/692)) ([65b91c2](https://github.com/dmnktoe/httpjpg/commit/65b91c2ae56f1308240b67adb61343f5affcc67d))
* update dependency next to ^16.5.1 ([#714](https://github.com/dmnktoe/httpjpg/issues/714)) ([711ace4](https://github.com/dmnktoe/httpjpg/commit/711ace4d334a28df1873335597d0a29084aa9b7f))
* update github actions ([#641](https://github.com/dmnktoe/httpjpg/issues/641)) ([3e06b2d](https://github.com/dmnktoe/httpjpg/commit/3e06b2df6b3dd7ea3f85987b396cd99b3632202d))
* update production dependencies ([#669](https://github.com/dmnktoe/httpjpg/issues/669)) ([fb5a3e0](https://github.com/dmnktoe/httpjpg/commit/fb5a3e0859ffbfec6c2226aff45f9c4ba9e7f32c))

## [2.18.1](https://github.com/dmnktoe/httpjpg/compare/v2.18.0...v2.18.1) (2026-12-09)


### Fixed

* **portfolio:** delete a feed video from r2 once no post shows it ([#696](https://github.com/dmnktoe/httpjpg/issues/696)) ([98eecc8](https://github.com/dmnktoe/httpjpg/commit/98eecc873f4bc6efc7d94987a02f084068214f52))
* **portfolio:** keep failed storyblok list reads out of the cms hour ([#697](https://github.com/dmnktoe/httpjpg/issues/697)) ([38b0f6d](https://github.com/dmnktoe/httpjpg/commit/38b0f6d56e518d66f35bec4353d479e347928bad))
* **portfolio:** list published work in the header, not its unpublished draft ([#698](https://github.com/dmnktoe/httpjpg/issues/698)) ([396a50a](https://github.com/dmnktoe/httpjpg/commit/396a50a53e5b7de508046a6434aae7d593342f79))
* **portfolio:** read four widget routes through their cache and their switch ([#700](https://github.com/dmnktoe/httpjpg/issues/700)) ([192fb21](https://github.com/dmnktoe/httpjpg/commit/192fb219a57b4747f6c18a68c36cde6fe3097541))


### Changed

* weekly cleanup for safe fetch, integration helpers, and dock app stories ([#699](https://github.com/dmnktoe/httpjpg/issues/699)) ([bb435b9](https://github.com/dmnktoe/httpjpg/commit/bb435b9bac570400426da1c4e56c93c9b68b0d0d))


### Dependencies

* update dev dependencies ([#684](https://github.com/dmnktoe/httpjpg/issues/684)) ([e63fd99](https://github.com/dmnktoe/httpjpg/commit/e63fd99ec746b7e2565b0afc4ea9c8db53275869))
* update node.js to v26.15.0 ([#701](https://github.com/dmnktoe/httpjpg/issues/701)) ([e8ec2e8](https://github.com/dmnktoe/httpjpg/commit/e8ec2e8b97614a583554af6c716fa0f4592fd930))

## [2.18.0](https://github.com/dmnktoe/httpjpg/compare/v2.17.0...v2.18.0) (2026-12-09)


### Added

* **dock:** a Schalke matchday scoreboard with a ball that wiggles ([#668](https://github.com/dmnktoe/httpjpg/issues/668)) ([379ed10](https://github.com/dmnktoe/httpjpg/commit/379ed10aeb04e2736cce23451699e94da7686728))
* **dock:** record crate of the newest Discogs additions ([#665](https://github.com/dmnktoe/httpjpg/issues/665)) ([c746910](https://github.com/dmnktoe/httpjpg/commit/c74691008a8dbe981d787a76d10e2ec47764eb52))
* **dock:** video store shelf of the latest Letterboxd films ([#666](https://github.com/dmnktoe/httpjpg/issues/666)) ([44e8334](https://github.com/dmnktoe/httpjpg/commit/44e8334fb912b7065fdc6a099f08aa18c733f843))
* **now-playing:** a picture disc under glass in an aluminium ring for the dock tile ([#678](https://github.com/dmnktoe/httpjpg/issues/678)) ([87d74cd](https://github.com/dmnktoe/httpjpg/commit/87d74cd082556c4c38faa137a888377561077f24))
* **portfolio:** a 3d crt with a floppy, a thicker dvd case and a photo stack badge ([#676](https://github.com/dmnktoe/httpjpg/issues/676)) ([6afd269](https://github.com/dmnktoe/httpjpg/commit/6afd26994bdcd5a7054fc88a17a916f21069856d))
* **portfolio:** a calendar in the dock with today on its tile ([#662](https://github.com/dmnktoe/httpjpg/issues/662)) ([1462da1](https://github.com/dmnktoe/httpjpg/commit/1462da1cbadda3a9aad47023bcd95e287a207e74))
* **portfolio:** a pixel pet that lives on the dock ([#661](https://github.com/dmnktoe/httpjpg/issues/661)) ([f9f7589](https://github.com/dmnktoe/httpjpg/commit/f9f7589c20ef7e9ad66fba11da10e26244b5489d))
* **portfolio:** a platinum CRT for the nostalgia slideshow's dock tile ([#673](https://github.com/dmnktoe/httpjpg/issues/673)) ([6006620](https://github.com/dmnktoe/httpjpg/commit/6006620d6d04a98e481f057ba7b45cf609d900d8))
* **portfolio:** a quick look webloc with the work's picture and a 3d record crate ([#677](https://github.com/dmnktoe/httpjpg/issues/677)) ([af39b40](https://github.com/dmnktoe/httpjpg/commit/af39b402f46b169b49859d5ce4a67374f2cbaf3e))
* **portfolio:** a Snow Leopard weather widget in the dock ([#667](https://github.com/dmnktoe/httpjpg/issues/667)) ([1fac551](https://github.com/dmnktoe/httpjpg/commit/1fac55123a8c8d834adf6e825be74c0d597d07de))
* **portfolio:** a terminal in the dock that browses the work ([#660](https://github.com/dmnktoe/httpjpg/issues/660)) ([53067c4](https://github.com/dmnktoe/httpjpg/commit/53067c4087439f43dcb567f3136e6ae7221b6f11))
* **portfolio:** an activity monitor in the dock with commits and coding hours ([#664](https://github.com/dmnktoe/httpjpg/issues/664)) ([5eb5aa6](https://github.com/dmnktoe/httpjpg/commit/5eb5aa65aee3a0fde8ed93a2654659f8a60efc03))
* **portfolio:** an iChat buddy list in the dock with your Discord status ([#663](https://github.com/dmnktoe/httpjpg/issues/663)) ([b7c4442](https://github.com/dmnktoe/httpjpg/commit/b7c4442427ee8bb6bbd34746f9e89ab60e9c6c8f))
* **portfolio:** an instrument dial for the activity monitor's dock tile ([#671](https://github.com/dmnktoe/httpjpg/issues/671)) ([082664a](https://github.com/dmnktoe/httpjpg/commit/082664a6d9a5e204d182243d815a09d1db8ea53a))
* **portfolio:** dock the nostalgia slideshow into a little CRT ([#650](https://github.com/dmnktoe/httpjpg/issues/650)) ([e3a6333](https://github.com/dmnktoe/httpjpg/commit/e3a63330b5d3c49ff7ff48b7040d718e02deae65))
* **portfolio:** open the PSN card bottom-left, above the nostalgia slideshow ([#657](https://github.com/dmnktoe/httpjpg/issues/657)) ([98f86ac](https://github.com/dmnktoe/httpjpg/commit/98f86ac6eb30425b77fe2cdb884d7a5489bfa458))
* **portfolio:** premium dock icons for calendar, crate, dvd, weather, schalke and webloc ([#674](https://github.com/dmnktoe/httpjpg/issues/674)) ([2b60c19](https://github.com/dmnktoe/httpjpg/commit/2b60c19aae830d20b7ecb607e9d10d7aefd51478))
* **portfolio:** read the x footer line from xflux instead of tweetapi ([#685](https://github.com/dmnktoe/httpjpg/issues/685)) ([41c869e](https://github.com/dmnktoe/httpjpg/commit/41c869e994f0b9eacc804e6108cc37b8ca09b8e0))
* **portfolio:** start every widget in the dock, dock the PSN card, open room smoothly ([#645](https://github.com/dmnktoe/httpjpg/issues/645)) ([66c7d13](https://github.com/dmnktoe/httpjpg/commit/66c7d1386a321ab88d5a99e036eda1d0e5d4bfdd))
* **portfolio:** the latest psn trophy as a cup on a lacquer plinth for the dock tile ([#679](https://github.com/dmnktoe/httpjpg/issues/679)) ([5c34f11](https://github.com/dmnktoe/httpjpg/commit/5c34f117690bb4231860ec167ff405dd146507c3))
* **portfolio:** x client in the dock, a glass speech bubble with a bluebird ([#686](https://github.com/dmnktoe/httpjpg/issues/686)) ([93beb83](https://github.com/dmnktoe/httpjpg/commit/93beb83d175764c51195ff36232b4485fe3e5369))
* **storyblok-utils:** add the education and community work tags ([#640](https://github.com/dmnktoe/httpjpg/issues/640)) ([76649b8](https://github.com/dmnktoe/httpjpg/commit/76649b8ab6427771c47b9bf2d94835c9f602071c))
* **storyblok-utils:** cut the work tags from 70 to 14 ([#638](https://github.com/dmnktoe/httpjpg/issues/638)) ([00baeff](https://github.com/dmnktoe/httpjpg/commit/00baeffff94cf203fcd383c07eb1fd35a59eb704))
* **ui:** an old-school jelly messenger for the buddy list ([#672](https://github.com/dmnktoe/httpjpg/issues/672)) ([6764967](https://github.com/dmnktoe/httpjpg/commit/6764967e97c5b39928e8c261e369ee294ba8a4e7))
* **ui:** carry the live preview link as a webloc in the dock ([#658](https://github.com/dmnktoe/httpjpg/issues/658)) ([a61748d](https://github.com/dmnktoe/httpjpg/commit/a61748d42d5f8a3007673ffff4f1a5d13bc10bcc))
* **ui:** crisp silver CRT for the nostalgia slideshow in the dock ([#659](https://github.com/dmnktoe/httpjpg/issues/659)) ([b3d91ba](https://github.com/dmnktoe/httpjpg/commit/b3d91ba76478bc4f8cb71010f8fd879a5831cf78))
* **ui:** play feed videos on their own, without the browser's player ([#652](https://github.com/dmnktoe/httpjpg/issues/652)) ([52933ec](https://github.com/dmnktoe/httpjpg/commit/52933ec611e769d7bd5b9cedc2f1b110b98a0417))
* **ui:** slim the site header on the feed so the posts start higher ([#653](https://github.com/dmnktoe/httpjpg/issues/653)) ([161aee6](https://github.com/dmnktoe/httpjpg/commit/161aee6cfeed924d28c08f4736d7822a4e6e60ae))
* **ui:** tighten the feed's app bar and profile so the posts start sooner ([#655](https://github.com/dmnktoe/httpjpg/issues/655)) ([de12a7f](https://github.com/dmnktoe/httpjpg/commit/de12a7fa26493f2fd9abac18e0775f2b69fdbae0))
* **ui:** trail sparkles behind the genie and burst at the slot ([#648](https://github.com/dmnktoe/httpjpg/issues/648)) ([0adcd11](https://github.com/dmnktoe/httpjpg/commit/0adcd11855157a3ff697872f0c84a80ceaaf0eb1))


### Fixed

* **portfolio:** answer a non-json weather or lanyard body with a 502 ([#695](https://github.com/dmnktoe/httpjpg/issues/695)) ([56c18a0](https://github.com/dmnktoe/httpjpg/commit/56c18a069a75da63a7f361382ee7005dcc08eb9a))
* **portfolio:** one 404 screen for the proxy and the catch-all ([#683](https://github.com/dmnktoe/httpjpg/issues/683)) ([703d057](https://github.com/dmnktoe/httpjpg/commit/703d057c5b47bb02530b0ccf6ec3a81a3c37817c))
* **portfolio:** rate-limit the visitor behind Cloudflare, not its edge ([#644](https://github.com/dmnktoe/httpjpg/issues/644)) ([6e8bed4](https://github.com/dmnktoe/httpjpg/commit/6e8bed41edc288d5cee61183240e89e2a3d42ca5))
* **portfolio:** read the psn avatar from the legacy profile when the account profile has none ([#681](https://github.com/dmnktoe/httpjpg/issues/681)) ([f4710f4](https://github.com/dmnktoe/httpjpg/commit/f4710f4ded1e5c3d1554584d971618b0fbd76a1e))
* **portfolio:** render no floating widget below lg ([#690](https://github.com/dmnktoe/httpjpg/issues/690)) ([4bf5c61](https://github.com/dmnktoe/httpjpg/commit/4bf5c6135af6144ebeb3e46397ed2534094f2b5f))
* **portfolio:** sharp profile picture in the x client window ([#687](https://github.com/dmnktoe/httpjpg/issues/687)) ([2e748af](https://github.com/dmnktoe/httpjpg/commit/2e748af3f80f2487d5a3b88edd3255186b059543))
* **portfolio:** show the feed panel only from lg up ([#689](https://github.com/dmnktoe/httpjpg/issues/689)) ([c22c2ca](https://github.com/dmnktoe/httpjpg/commit/c22c2cae2b3e3392bd48c08643b18627ea881969))
* **portfolio:** treat an unreachable widget upstream like a timeout ([#643](https://github.com/dmnktoe/httpjpg/issues/643)) ([8f5061b](https://github.com/dmnktoe/httpjpg/commit/8f5061b4cd5a7301dfc291b10d95af3f136b4645))
* **portfolio:** truncate a long branch in the GitHub footer line ([#642](https://github.com/dmnktoe/httpjpg/issues/642)) ([723af9d](https://github.com/dmnktoe/httpjpg/commit/723af9d93cd21c1ed65a2cb24562a8d627ffd86f))
* **ui:** bend the genie sideways when the slot is beside the window ([#649](https://github.com/dmnktoe/httpjpg/issues/649)) ([b0e4c78](https://github.com/dmnktoe/httpjpg/commit/b0e4c7878642861290e92073cfb784c15f25253c))
* **ui:** keep the full header on phones, slim it on the feed from lg up only ([#654](https://github.com/dmnktoe/httpjpg/issues/654)) ([f7f8be9](https://github.com/dmnktoe/httpjpg/commit/f7f8be9e537d0b9f807fa22afc220469ce6ee4ed))
* **ui:** keep the genie's copy visible when the window is already hidden ([#647](https://github.com/dmnktoe/httpjpg/issues/647)) ([1059f38](https://github.com/dmnktoe/httpjpg/commit/1059f38d2b822be3ec95cbf513494fbe39b2f012))
* **ui:** let the dock sink away once the last window is open again ([#656](https://github.com/dmnktoe/httpjpg/issues/656)) ([7c30796](https://github.com/dmnktoe/httpjpg/commit/7c307967c6320e6a9cc7d6b8d078442a6dd70790))
* **ui:** pour the now playing glow without boxy edges or seams ([#651](https://github.com/dmnktoe/httpjpg/issues/651)) ([0f0565c](https://github.com/dmnktoe/httpjpg/commit/0f0565c0a524d8ed92f78b2b0f300f848150f1df))
* **ui:** start the slim header at the full header's height ([#682](https://github.com/dmnktoe/httpjpg/issues/682)) ([8fc3c23](https://github.com/dmnktoe/httpjpg/commit/8fc3c239e9aa4a5347e40bf9252dd2e916e108a2))
* **ui:** warp the genie's bands onto the funnel so no seams show ([#646](https://github.com/dmnktoe/httpjpg/issues/646)) ([b898b26](https://github.com/dmnktoe/httpjpg/commit/b898b266cda6b602716e2b83a8edca7dd6d88b3d))


### Changed

* **portfolio:** take the schalke matchday board out of the dock ([#675](https://github.com/dmnktoe/httpjpg/issues/675)) ([a04f005](https://github.com/dmnktoe/httpjpg/commit/a04f0050915f36b8121cd326c6e2457ece619067))
* **portfolio:** take the terminal and the dock pet out again ([#670](https://github.com/dmnktoe/httpjpg/issues/670)) ([ceaf68b](https://github.com/dmnktoe/httpjpg/commit/ceaf68b1557afa1f1a4dfdd5ee009b4ce043383f))

## [2.17.0](https://github.com/dmnktoe/httpjpg/compare/v2.16.0...v2.17.0) (2026-12-02)


### Added

* **footer:** draw a note when a Last.fm scrobble has no cover ([#601](https://github.com/dmnktoe/httpjpg/issues/601)) ([c217d2c](https://github.com/dmnktoe/httpjpg/commit/c217d2c16c884574d610f710872f0e51c3183a10))
* **footer:** let live lines shimmer in lime and keep them fresh ([#602](https://github.com/dmnktoe/httpjpg/issues/602)) ([4a761fb](https://github.com/dmnktoe/httpjpg/commit/4a761fb666a17a753d6e788b7b9d21a1183172e0))
* **portfolio:** add an Insta-style feed, a floating panel and viewport scaling ([#591](https://github.com/dmnktoe/httpjpg/issues/591)) ([e3a642d](https://github.com/dmnktoe/httpjpg/commit/e3a642d2eb526b0538157a32987604fbb5c72b14))
* **portfolio:** count visitors and the week's coding in the footer ([#622](https://github.com/dmnktoe/httpjpg/issues/622)) ([03ac159](https://github.com/dmnktoe/httpjpg/commit/03ac1593ccc5e496e038720b1d4f8f28ce54f5fa))
* **portfolio:** describe feed posts to search engines ([#619](https://github.com/dmnktoe/httpjpg/issues/619)) ([dd92b63](https://github.com/dmnktoe/httpjpg/commit/dd92b63435b1cc5e1616beae3c6d720608262d6c))
* **portfolio:** fold older footer status lines behind a toggle ([#590](https://github.com/dmnktoe/httpjpg/issues/590)) ([7064bc0](https://github.com/dmnktoe/httpjpg/commit/7064bc03d566b984a4bf44d17ffd5fb67455586c))
* **portfolio:** put the trophy card and the nostalgia slideshow back in their corners ([#603](https://github.com/dmnktoe/httpjpg/issues/603)) ([c9b719f](https://github.com/dmnktoe/httpjpg/commit/c9b719fd8461b9ee15976ec0fc46ed90a2d9032a))
* **portfolio:** read the scrobble line from ListenBrainz ([#626](https://github.com/dmnktoe/httpjpg/issues/626)) ([caeab31](https://github.com/dmnktoe/httpjpg/commit/caeab318908962908471b20a3b974850c4de8b88))
* **portfolio:** read the visitors counter with an Umami API key ([#631](https://github.com/dmnktoe/httpjpg/issues/631)) ([7910008](https://github.com/dmnktoe/httpjpg/commit/7910008a50c0d1ee8a7a7bcaeb918dcc96ecb9d2))
* **portfolio:** rebuild the feed as a profile, and write, edit and delete posts from the browser ([#596](https://github.com/dmnktoe/httpjpg/issues/596)) ([c57f67f](https://github.com/dmnktoe/httpjpg/commit/c57f67ff36878136419a262338ab329c4477671d))
* **portfolio:** ride out a busy model and say how long to wait ([#614](https://github.com/dmnktoe/httpjpg/issues/614)) ([acbfde3](https://github.com/dmnktoe/httpjpg/commit/acbfde306526fb43e793eb40b4c1cccd7d9f0152))
* **portfolio:** upload feed videos to Cloudflare R2 ([#615](https://github.com/dmnktoe/httpjpg/issues/615)) ([09e1341](https://github.com/dmnktoe/httpjpg/commit/09e1341fe82a3abb513dfe3b5e0874c31388b353))
* **seo:** per-story SEO fields, article Open Graph and complete structured data ([#632](https://github.com/dmnktoe/httpjpg/issues/632)) ([c5f8230](https://github.com/dmnktoe/httpjpg/commit/c5f823052006cf94f9f443bb8d5f38e26cf41739))
* **ui:** dress the feed panel as a Snow Leopard window, and fix drags, the cursor and sideways photos ([#597](https://github.com/dmnktoe/httpjpg/issues/597)) ([e05e75b](https://github.com/dmnktoe/httpjpg/commit/e05e75b6512b963db79d2a90b0d115d82476cf12))
* **ui:** head the feed like a 2010 iPhone app ([#607](https://github.com/dmnktoe/httpjpg/issues/607)) ([6d710e3](https://github.com/dmnktoe/httpjpg/commit/6d710e34cb512be7032e81a027e984e586e34586))
* **ui:** let the feed panel's lights and arrows work ([#620](https://github.com/dmnktoe/httpjpg/issues/620)) ([c35c6a2](https://github.com/dmnktoe/httpjpg/commit/c35c6a22720564374573975718184ea259cdddba))
* **ui:** load with Battlelog's bars ([#621](https://github.com/dmnktoe/httpjpg/issues/621)) ([e163d7c](https://github.com/dmnktoe/httpjpg/commit/e163d7caf8b917dbb784475f934da52ee51933c7))
* **ui:** polish the feed panel's title bar ([#599](https://github.com/dmnktoe/httpjpg/issues/599)) ([f7152bb](https://github.com/dmnktoe/httpjpg/commit/f7152bbb3436f2132267ed41c64d6c928431a15f))
* **ui:** pour the feed window into a dock with the yellow light ([#629](https://github.com/dmnktoe/httpjpg/issues/629)) ([c96c245](https://github.com/dmnktoe/httpjpg/commit/c96c24550f28d319654e480f4a0cbd8e29691d20))


### Fixed

* **portfolio:** keep the draft exit and entry redirects on the site ([#633](https://github.com/dmnktoe/httpjpg/issues/633)) ([3b72c9f](https://github.com/dmnktoe/httpjpg/commit/3b72c9f8a5a5933441df8430be940fe1c7a4cd8e))
* **portfolio:** make the feed's clicks, carousel and lightbox behave ([#595](https://github.com/dmnktoe/httpjpg/issues/595)) ([b595ddc](https://github.com/dmnktoe/httpjpg/commit/b595ddc5dba9c3f16cbe11ddb0d1abaa506572e4))
* **portfolio:** only read drafts for a trusted preview request ([#594](https://github.com/dmnktoe/httpjpg/issues/594)) ([74ba5d3](https://github.com/dmnktoe/httpjpg/commit/74ba5d3a6220b13bed632afa4f63bdc5f728a411))
* **portfolio:** show why WakaTime is empty and retry failed widgets sooner ([#630](https://github.com/dmnktoe/httpjpg/issues/630)) ([1eda44f](https://github.com/dmnktoe/httpjpg/commit/1eda44f690aa207eb2d81e52d79adcf0be080730))
* **portfolio:** sign Discogs requests and name Last.fm's error ([#617](https://github.com/dmnktoe/httpjpg/issues/617)) ([ceca15e](https://github.com/dmnktoe/httpjpg/commit/ceca15e72467ae8c237ce170f73d1a01e0296a93))
* **ui:** hide the feed panel's light glyphs again after a click ([#625](https://github.com/dmnktoe/httpjpg/issues/625)) ([8d9d1da](https://github.com/dmnktoe/httpjpg/commit/8d9d1dafc1674b0c5eb9233268517a4007e2e6f5))
* **ui:** keep the shimmer's base text in its inherited colour ([#604](https://github.com/dmnktoe/httpjpg/issues/604)) ([a9631a4](https://github.com/dmnktoe/httpjpg/commit/a9631a4f94ebb6403f2dd54384a6ab19775a7565))
* **ui:** point the header's music and pics link at the feed ([#606](https://github.com/dmnktoe/httpjpg/issues/606)) ([b779a30](https://github.com/dmnktoe/httpjpg/commit/b779a30a7493ab15df3109dd49a574a6f7ec59e8))
* **ui:** set paragraphs back to a 1.5 line height ([#600](https://github.com/dmnktoe/httpjpg/issues/600)) ([432fcd5](https://github.com/dmnktoe/httpjpg/commit/432fcd5e060028b68fe3fbd8baeedb50d81e4bf4))
* **ui:** step the feed panel back the other way ([#634](https://github.com/dmnktoe/httpjpg/issues/634)) ([b18798d](https://github.com/dmnktoe/httpjpg/commit/b18798da00ac1cdfcf72ac4d397a97f57054db15))
* **widgets:** bearer tokens for Umami and WakaTime, wait out rate limits ([#636](https://github.com/dmnktoe/httpjpg/issues/636)) ([29b7b90](https://github.com/dmnktoe/httpjpg/commit/29b7b907e013e4f22dbdfa405f71a67e6ee3b88e))


### Changed

* **portfolio:** rename the scrobble line to ListenBrainz ([#627](https://github.com/dmnktoe/httpjpg/issues/627)) ([c2f5e2f](https://github.com/dmnktoe/httpjpg/commit/c2f5e2f81f9054185f2fa31287a45e5fa00ec7a7))
* **portfolio:** stop tilting the trophy card ([#605](https://github.com/dmnktoe/httpjpg/issues/605)) ([6024062](https://github.com/dmnktoe/httpjpg/commit/6024062c37b1e79676054cdf960da2a9f5b5a6e6))
* **ui:** mark music tiles with a note in the grid's corner ([#618](https://github.com/dmnktoe/httpjpg/issues/618)) ([d830305](https://github.com/dmnktoe/httpjpg/commit/d830305870727c780109bc322c30e238563d7e75))
* **ui:** sharpen the Battlelog throbber and run it smoother ([#628](https://github.com/dmnktoe/httpjpg/issues/628)) ([2b83971](https://github.com/dmnktoe/httpjpg/commit/2b839716ea8a048412cde8ac983d76be24c762bb))
* weekly cleanup for dock story, studio canvas item, and widget retry constant ([#635](https://github.com/dmnktoe/httpjpg/issues/635)) ([d8674f6](https://github.com/dmnktoe/httpjpg/commit/d8674f660c683d0bae2b4a5dfe7489a68dd3de41))
* weekly cleanup for feed stories, studio inspector fields, and zod catalog ([#616](https://github.com/dmnktoe/httpjpg/issues/616)) ([7d5d838](https://github.com/dmnktoe/httpjpg/commit/7d5d838af58864807130db200dec6c1868bdf6d8))


### Dependencies

* lock file maintenance ([#609](https://github.com/dmnktoe/httpjpg/issues/609)) ([fc89f2a](https://github.com/dmnktoe/httpjpg/commit/fc89f2a9eead0ba5f8f79eaacdca280480bc9f8c))
* update chromaui/action digest to be77177 ([#610](https://github.com/dmnktoe/httpjpg/issues/610)) ([737401a](https://github.com/dmnktoe/httpjpg/commit/737401a2cd294e359c2ff5f48f6dd6487c94af53))
* update dependency @types/react to ^19.3.3 ([#608](https://github.com/dmnktoe/httpjpg/issues/608)) ([1793dbd](https://github.com/dmnktoe/httpjpg/commit/1793dbd868b852f81410b3027e693ee7557dabb5))
* update dev dependencies ([#598](https://github.com/dmnktoe/httpjpg/issues/598)) ([f8be55f](https://github.com/dmnktoe/httpjpg/commit/f8be55f6db4fb6e519c66287f2b9c477320086f5))
* update dev dependencies ([#611](https://github.com/dmnktoe/httpjpg/issues/611)) ([e78352a](https://github.com/dmnktoe/httpjpg/commit/e78352af5b8468f69c092c3f2bebbbdf07c20d12))
* update node.js to v26.14.0 ([#613](https://github.com/dmnktoe/httpjpg/issues/613)) ([99dae70](https://github.com/dmnktoe/httpjpg/commit/99dae70c1e54542749f44214878025fdb43ef0f4))
* update pnpm to v11.29.0 ([#593](https://github.com/dmnktoe/httpjpg/issues/593)) ([c217b0b](https://github.com/dmnktoe/httpjpg/commit/c217b0b327549f3c84bfbbd2ff5e4a830c2a7318))
* update production dependencies ([#586](https://github.com/dmnktoe/httpjpg/issues/586)) ([b1fa942](https://github.com/dmnktoe/httpjpg/commit/b1fa942a4938d3039f38eaa5e33afb33e4b308aa))
* update production dependencies ([#612](https://github.com/dmnktoe/httpjpg/issues/612)) ([3f45ac9](https://github.com/dmnktoe/httpjpg/commit/3f45ac96b58dc5e4b0c8fc02f922f92bf3087e51))

## [2.16.0](https://github.com/dmnktoe/httpjpg/compare/v2.15.1...v2.16.0) (2026-11-25)


### Added

* **portfolio:** add Last.fm, Steam, YouTube, GitHub and Reddit footer lines as pixel art ([#583](https://github.com/dmnktoe/httpjpg/issues/583)) ([a2bd5ab](https://github.com/dmnktoe/httpjpg/commit/a2bd5ab8ddbeffbb310e34fa17a9034d8db31599))
* **portfolio:** order the footer by recency and show the last Steam game ([#588](https://github.com/dmnktoe/httpjpg/issues/588)) ([9e01d4e](https://github.com/dmnktoe/httpjpg/commit/9e01d4e8dc1e2145ddd05342387fd8b8b552a69b))


### Fixed

* **ui:** extract cva recipes imported from styled-system ([#589](https://github.com/dmnktoe/httpjpg/issues/589)) ([a484911](https://github.com/dmnktoe/httpjpg/commit/a484911499949f073ff41b84e9149dce2c0c79de))


### Changed

* **ui:** fill tags instead of outlining them ([#587](https://github.com/dmnktoe/httpjpg/issues/587)) ([6941c1c](https://github.com/dmnktoe/httpjpg/commit/6941c1cb30a7b39bd3952d95799905bdc4271a52))
* weekly cleanup for studio pickers, dead exports, and status line tests ([#582](https://github.com/dmnktoe/httpjpg/issues/582)) ([955bbfb](https://github.com/dmnktoe/httpjpg/commit/955bbfb4ce8673370b3a43e986ced5858a674c9f))


### Dependencies

* lock file maintenance ([#581](https://github.com/dmnktoe/httpjpg/issues/581)) ([1f23c1d](https://github.com/dmnktoe/httpjpg/commit/1f23c1d7bc7420f16edde1083462818baba49a04))
* update dependency @testing-library/jest-dom to v8 ([#580](https://github.com/dmnktoe/httpjpg/issues/580)) ([d2831ee](https://github.com/dmnktoe/httpjpg/commit/d2831ee474f8754592881a50ee4153f859baf52d))
* update dependency lint-staged to ^17.6.2 ([#585](https://github.com/dmnktoe/httpjpg/issues/585)) ([2853e9a](https://github.com/dmnktoe/httpjpg/commit/2853e9a83d7cc6573c87bbbf2a2177a7161c7ee4))
* update dev dependencies ([#577](https://github.com/dmnktoe/httpjpg/issues/577)) ([33ca5fe](https://github.com/dmnktoe/httpjpg/commit/33ca5fef7006c1b639dc0781d5e4d9f6770ce303))
* update github actions ([#576](https://github.com/dmnktoe/httpjpg/issues/576)) ([13ce70f](https://github.com/dmnktoe/httpjpg/commit/13ce70fe7574cc512eab5cdce21460cfbbd12854))
* update pnpm to v11.28.13 ([#579](https://github.com/dmnktoe/httpjpg/issues/579)) ([c751f05](https://github.com/dmnktoe/httpjpg/commit/c751f05d64939f558de204e6678063b44a26d665))
* update production dependencies ([#578](https://github.com/dmnktoe/httpjpg/issues/578)) ([447c79c](https://github.com/dmnktoe/httpjpg/commit/447c79cd10410e73fc939fa9b5b62a8a9b5ed5ee))

## [2.15.1](https://github.com/dmnktoe/httpjpg/compare/v2.15.0...v2.15.1) (2026-11-18)


### Fixed

* **portfolio:** show only the crests the server could pixelate ([#573](https://github.com/dmnktoe/httpjpg/issues/573)) ([13cd809](https://github.com/dmnktoe/httpjpg/commit/13cd8097ce00c967873b192b173e1e84d031e535))


### Dependencies

* lock file maintenance ([#561](https://github.com/dmnktoe/httpjpg/issues/561)) ([249b5d0](https://github.com/dmnktoe/httpjpg/commit/249b5d0fd5284fd78a4ecb1a47245bacb78a7166))
* update chromaui/action digest to 86505fc ([#574](https://github.com/dmnktoe/httpjpg/issues/574)) ([5dd1025](https://github.com/dmnktoe/httpjpg/commit/5dd1025b252aabb368d4fc10da03eecb7744ba7b))

## [2.15.0](https://github.com/dmnktoe/httpjpg/compare/v2.14.1...v2.15.0) (2026-11-17)


### Added

* **portfolio:** bring back the opponent crest in the s04 line ([#571](https://github.com/dmnktoe/httpjpg/issues/571)) ([b084d71](https://github.com/dmnktoe/httpjpg/commit/b084d7136329ad9205ca95f843977cdb9ec25f4c))
* **portfolio:** preview the next Schalke match in the s04 status line ([#564](https://github.com/dmnktoe/httpjpg/issues/564)) ([810b053](https://github.com/dmnktoe/httpjpg/commit/810b053cd24f27f69148e7169739a86f01b49d05))


### Fixed

* **storyblok-utils:** store negative margins with U+2212 in Storyblok ([#563](https://github.com/dmnktoe/httpjpg/issues/563)) ([6b1e431](https://github.com/dmnktoe/httpjpg/commit/6b1e431cc80eff07b20739529028db9d53f217a6))


### Changed

* **ui:** fade the footer background on dark pages ([#570](https://github.com/dmnktoe/httpjpg/issues/570)) ([462dc8b](https://github.com/dmnktoe/httpjpg/commit/462dc8b6ed664302db843678f5b38e304b8308b1))
* weekly cleanup for og route split, workspace manifests, and agents doc drift ([#569](https://github.com/dmnktoe/httpjpg/issues/569)) ([a655804](https://github.com/dmnktoe/httpjpg/commit/a6558046a48e1c619cbb0d09e7964940599d26f1))


### Dependencies

* update chromaui/action digest to 6efa19d ([#568](https://github.com/dmnktoe/httpjpg/issues/568)) ([da931ef](https://github.com/dmnktoe/httpjpg/commit/da931ef1cf4e53dfd3a1864aa269741307e715ba))
* update dependency jsdom to ^31.0.1 ([#562](https://github.com/dmnktoe/httpjpg/issues/562)) ([15fb9ff](https://github.com/dmnktoe/httpjpg/commit/15fb9ff55c6e23bb9ae769e67f16909ba81d410b))
* update dev dependencies ([#566](https://github.com/dmnktoe/httpjpg/issues/566)) ([520b00a](https://github.com/dmnktoe/httpjpg/commit/520b00a8fbf40a7d0d2b1c73d362c7867e63b635))
* update pnpm to v11.28.12 ([#544](https://github.com/dmnktoe/httpjpg/issues/544)) ([85c050e](https://github.com/dmnktoe/httpjpg/commit/85c050ed42320b3f78a6cb5bfa5a62a2f9af8f74))

## [2.14.1](https://github.com/dmnktoe/httpjpg/compare/v2.14.0...v2.14.1) (2026-11-16)


### Fixed

* **storyblok-utils:** label negative margins with U+2212 for Storyblok ([#558](https://github.com/dmnktoe/httpjpg/issues/558)) ([2f47b0f](https://github.com/dmnktoe/httpjpg/commit/2f47b0f6f98fb7cb3eada7034d247d08ae8c0139))


### Dependencies

* lock file maintenance ([#559](https://github.com/dmnktoe/httpjpg/issues/559)) ([6e18cb5](https://github.com/dmnktoe/httpjpg/commit/6e18cb52d9a673e236f6697595fb949a4157b89e))

## [2.14.0](https://github.com/dmnktoe/httpjpg/compare/v2.13.1...v2.14.0) (2026-11-15)


### Added

* **search:** give ask the whole work list and smarter retrieval ([#555](https://github.com/dmnktoe/httpjpg/issues/555)) ([f702a49](https://github.com/dmnktoe/httpjpg/commit/f702a49c96a888442a5c87290b13910f0e96593e))

## [2.13.1](https://github.com/dmnktoe/httpjpg/compare/v2.13.0...v2.13.1) (2026-11-15)


### Dependencies

* update dependency motion to ^14.13.0 ([#556](https://github.com/dmnktoe/httpjpg/issues/556)) ([6b77232](https://github.com/dmnktoe/httpjpg/commit/6b772326291fc499a520e8aa7ec4a60d9d705d66))
* update dependency turbo to ^2.11.11 ([#553](https://github.com/dmnktoe/httpjpg/issues/553)) ([113fbc7](https://github.com/dmnktoe/httpjpg/commit/113fbc715eedf32f9149fccd2bebc2ff167c616d))

## [2.13.0](https://github.com/dmnktoe/httpjpg/compare/v2.12.2...v2.13.0) (2026-11-14)


### Added

* scatter draggable image and video windows on work pages ([#502](https://github.com/dmnktoe/httpjpg/issues/502)) ([06f8be5](https://github.com/dmnktoe/httpjpg/commit/06f8be58981ebbf599bc48d402f72a1b6a18483d))
* signed margins and grid-item pull-out ([#500](https://github.com/dmnktoe/httpjpg/issues/500)) ([1df928e](https://github.com/dmnktoe/httpjpg/commit/1df928e8afe739a89db73876e49209be22d0a0a9))
* **widgets:** add a Schalke 04 footer status line ([#546](https://github.com/dmnktoe/httpjpg/issues/546)) ([e8d83c3](https://github.com/dmnktoe/httpjpg/commit/e8d83c383acfddb8d6440bd856f9d0aa6d31bdbc))


### Fixed

* **ui:** responsive CMS grid placement and CSS-variable bridge for open values ([#520](https://github.com/dmnktoe/httpjpg/issues/520)) ([5e47e0f](https://github.com/dmnktoe/httpjpg/commit/5e47e0f32b09504ccc5e815212f437f153973b41))


### Changed

* drop comments that only restate the code ([#548](https://github.com/dmnktoe/httpjpg/issues/548)) ([6c5ab6b](https://github.com/dmnktoe/httpjpg/commit/6c5ab6ba6062d55d4fc227e128befe873ab9e69f))
* weekly cleanup for studio inspector split and format fix ([#543](https://github.com/dmnktoe/httpjpg/issues/543)) ([7e7ad6c](https://github.com/dmnktoe/httpjpg/commit/7e7ad6cb4a059add55faa1810ba665a27527cdc0))


### Tooling

* **ui:** match desktop-media styles the way jsdom 31 serialises them ([#549](https://github.com/dmnktoe/httpjpg/issues/549)) ([fa54a12](https://github.com/dmnktoe/httpjpg/commit/fa54a122a19a032bafbde3ffafd8c3e3f6bd73de))


### Dependencies

* lock file maintenance ([#534](https://github.com/dmnktoe/httpjpg/issues/534)) ([f542b72](https://github.com/dmnktoe/httpjpg/commit/f542b722e23a5e1733462d7d2fa8d37c54bd97be))
* update chromaui/action digest to 2b75e33 ([#542](https://github.com/dmnktoe/httpjpg/issues/542)) ([364be12](https://github.com/dmnktoe/httpjpg/commit/364be129d67548e6cbe967e081a0dbfe7a936c7a))
* update chromaui/action digest to 5d18868 ([#552](https://github.com/dmnktoe/httpjpg/issues/552)) ([2ddf16b](https://github.com/dmnktoe/httpjpg/commit/2ddf16b2755b372da3e4d7faa9bdb7244323dfc8))
* update dependency jsdom to v31 ([#541](https://github.com/dmnktoe/httpjpg/issues/541)) ([1471a5e](https://github.com/dmnktoe/httpjpg/commit/1471a5e2acafae20fcdb76c6b5aa8bda95a493e2))
* update dependency next to ^16.4.6 ([#538](https://github.com/dmnktoe/httpjpg/issues/538)) ([d87d6ad](https://github.com/dmnktoe/httpjpg/commit/d87d6adecf14f90f41f6bad18ed2f0b15a38cbf9))
* update dev dependencies ([#539](https://github.com/dmnktoe/httpjpg/issues/539)) ([5740e92](https://github.com/dmnktoe/httpjpg/commit/5740e924ebcba18fbee61428ac416ecc552ee232))
* update dev dependencies ([#547](https://github.com/dmnktoe/httpjpg/issues/547)) ([4782844](https://github.com/dmnktoe/httpjpg/commit/478284410da3980bfac40a5bcb47704f58685fef))
* update dev dependencies ([#551](https://github.com/dmnktoe/httpjpg/issues/551)) ([4b6ce78](https://github.com/dmnktoe/httpjpg/commit/4b6ce78ae47fdc392032952f981ad730a71243e6))
* update node.js to v26 ([#532](https://github.com/dmnktoe/httpjpg/issues/532)) ([43f1020](https://github.com/dmnktoe/httpjpg/commit/43f1020131b25d3b9288de52513387e96fa41ace))
* update pnpm to v11.28.11 ([#540](https://github.com/dmnktoe/httpjpg/issues/540)) ([1d8d194](https://github.com/dmnktoe/httpjpg/commit/1d8d194434ddc74cd67f62017de165caad3ad230))
* update production dependencies ([#531](https://github.com/dmnktoe/httpjpg/issues/531)) ([e40194a](https://github.com/dmnktoe/httpjpg/commit/e40194ae5fd77aae6253dba9416d7e9072dcce90))
* update production dependencies ([#550](https://github.com/dmnktoe/httpjpg/issues/550)) ([1264aa0](https://github.com/dmnktoe/httpjpg/commit/1264aa051ea0c8638d37735ff542e46162ea917b))

## [2.12.2](https://github.com/dmnktoe/httpjpg/compare/v2.12.1...v2.12.2) (2026-11-07)


### Tooling

* **agents:** sync the Node pin with .nvmrc ([#529](https://github.com/dmnktoe/httpjpg/issues/529)) ([7713325](https://github.com/dmnktoe/httpjpg/commit/771332574b8853029ff7e6bcb7adadc33d947a32))


### Dependencies

* update chromaui/action digest to 6ac4c49 ([#537](https://github.com/dmnktoe/httpjpg/issues/537)) ([d0ba665](https://github.com/dmnktoe/httpjpg/commit/d0ba6655496bb5d65ea7df9e7a01b134b4613742))
* update dependency @sentry/nextjs to ^11.9.0 ([#527](https://github.com/dmnktoe/httpjpg/issues/527)) ([bc66aeb](https://github.com/dmnktoe/httpjpg/commit/bc66aebc03a1d114e791fdef84fe16bdf00060b1))
* update dependency next to ^16.4.3 ([#528](https://github.com/dmnktoe/httpjpg/issues/528)) ([e23e2b0](https://github.com/dmnktoe/httpjpg/commit/e23e2b03295c45245e121aedb7ff48bcadc1e81a))
* update dependency next to ^16.4.5 ([#536](https://github.com/dmnktoe/httpjpg/issues/536)) ([9e621ac](https://github.com/dmnktoe/httpjpg/commit/9e621ac784f074fc669f3ccbd6264f4e4f673ac6))
* update dev dependencies ([#526](https://github.com/dmnktoe/httpjpg/issues/526)) ([9cf9939](https://github.com/dmnktoe/httpjpg/commit/9cf9939ded4f7f725007d49cb07dd63f188721c0))
* update github actions ([#524](https://github.com/dmnktoe/httpjpg/issues/524)) ([c4a7239](https://github.com/dmnktoe/httpjpg/commit/c4a72398380b294bda824dca000cfa54a2a98a85))
* update toolchain ([#533](https://github.com/dmnktoe/httpjpg/issues/533)) ([6b1a3ca](https://github.com/dmnktoe/httpjpg/commit/6b1a3ca09a864390b4e39972ee9bf68886083910))

## [2.12.1](https://github.com/dmnktoe/httpjpg/compare/v2.12.0...v2.12.1) (2026-10-26)


### Fixed

* **portfolio:** let crawlers fetch share images and favicons ([#523](https://github.com/dmnktoe/httpjpg/issues/523)) ([02ed5c1](https://github.com/dmnktoe/httpjpg/commit/02ed5c1311cd05a4b5184ade68187c6ce5821e4b))


### Dependencies

* lock file maintenance ([#522](https://github.com/dmnktoe/httpjpg/issues/522)) ([1c1c60e](https://github.com/dmnktoe/httpjpg/commit/1c1c60e80f84b3c76a2475d5a0dc0f9b0f855e51))
* update chromaui/action digest to 5bcadb5 ([#518](https://github.com/dmnktoe/httpjpg/issues/518)) ([307a2a5](https://github.com/dmnktoe/httpjpg/commit/307a2a55953c10df9a3eb23a54aaedac9bb119f7))
* update dependency storyblok-js-client to ^7.8.1 ([#521](https://github.com/dmnktoe/httpjpg/issues/521)) ([b00826a](https://github.com/dmnktoe/httpjpg/commit/b00826a7f96290ef67f5ef793e8185039c14f80f))
* update dev dependencies ([#515](https://github.com/dmnktoe/httpjpg/issues/515)) ([c5b6120](https://github.com/dmnktoe/httpjpg/commit/c5b612063ecc0c0953f1392eb473e2fc6ef22742))
* update toolchain ([#519](https://github.com/dmnktoe/httpjpg/issues/519)) ([52dcafa](https://github.com/dmnktoe/httpjpg/commit/52dcafa616164cf2255df88ac55533ef38dfc6c0))

## [2.12.0](https://github.com/dmnktoe/httpjpg/compare/v2.11.1...v2.12.0) (2026-10-21)


### Added

* entrance motion on layout and headline bloks ([#501](https://github.com/dmnktoe/httpjpg/issues/501)) ([610a64a](https://github.com/dmnktoe/httpjpg/commit/610a64a1bafc13742345f88f12c2ac63ddd9a17c))
* replace the yellow preview bar with page actions and draft tools ([#498](https://github.com/dmnktoe/httpjpg/issues/498)) ([8f2563b](https://github.com/dmnktoe/httpjpg/commit/8f2563bd5df7e819a0beb885af605cb90f5802ea))
* **search:** precise ranking and a better ⌘K search experience ([#510](https://github.com/dmnktoe/httpjpg/issues/510)) ([2c86b1d](https://github.com/dmnktoe/httpjpg/commit/2c86b1daca70691c3c9c2265384d991c7ab3ff6e))


### Fixed

* spell Domenik correctly in the ask prompt and test fixtures ([#516](https://github.com/dmnktoe/httpjpg/issues/516)) ([fb7b4bb](https://github.com/dmnktoe/httpjpg/commit/fb7b4bb269d414a6b4a2480f90aa46d465519101))
* **ui:** give the featured work card title its own full-width row ([#517](https://github.com/dmnktoe/httpjpg/issues/517)) ([64c143e](https://github.com/dmnktoe/httpjpg/commit/64c143ec9ee8783db5e3de6995b2d9770829c328))
* **ui:** stop lightbox theme feedback loop in Storybook Docs ([#499](https://github.com/dmnktoe/httpjpg/issues/499)) ([af91f4b](https://github.com/dmnktoe/httpjpg/commit/af91f4be01b254bdfe7b422ce63f9a94d5510952))


### Changed

* weekly cleanup for studio inspector, storybook stories, and config drift ([#495](https://github.com/dmnktoe/httpjpg/issues/495)) ([ae77f37](https://github.com/dmnktoe/httpjpg/commit/ae77f373b9544cb77be86d014d7b32ee1ef5bd6a))


### Dependencies

* lock file maintenance ([#514](https://github.com/dmnktoe/httpjpg/issues/514)) ([ca44627](https://github.com/dmnktoe/httpjpg/commit/ca4462719d5dd785ede674001200173e7f5e573f))
* update chromaui/action digest to 18599f2 ([#504](https://github.com/dmnktoe/httpjpg/issues/504)) ([481b1d2](https://github.com/dmnktoe/httpjpg/commit/481b1d2b380de27e02d8aae169c7a8a45d84e2b1))
* update chromaui/action digest to 8e6c25f ([#497](https://github.com/dmnktoe/httpjpg/issues/497)) ([d312575](https://github.com/dmnktoe/httpjpg/commit/d3125755904146af98c21eafd859d88a0a132da9))
* update chromaui/action digest to e50abd5 ([#507](https://github.com/dmnktoe/httpjpg/issues/507)) ([7e6da26](https://github.com/dmnktoe/httpjpg/commit/7e6da260892916e8c85c0963deda76acf1c48492))
* update dependency @sentry/nextjs to ^11.8.0 ([#508](https://github.com/dmnktoe/httpjpg/issues/508)) ([e2e4c1c](https://github.com/dmnktoe/httpjpg/commit/e2e4c1c29620a8463087d9dd320717b9420d7aa5))
* update dependency next to ^16.4.2 ([#513](https://github.com/dmnktoe/httpjpg/issues/513)) ([27f914e](https://github.com/dmnktoe/httpjpg/commit/27f914e9f10e2b8d0082127cbeaf6205defd95b5))
* update dev dependencies ([#506](https://github.com/dmnktoe/httpjpg/issues/506)) ([b6b2d1e](https://github.com/dmnktoe/httpjpg/commit/b6b2d1ef59a260d8c17e66cceee50419413aef79))
* update node.js to v24.22.0 ([#503](https://github.com/dmnktoe/httpjpg/issues/503)) ([29ed348](https://github.com/dmnktoe/httpjpg/commit/29ed348e5b6f30d81230ebf74782d97c992b4942))
* update pnpm to v11.28.6 ([#509](https://github.com/dmnktoe/httpjpg/issues/509)) ([36bf5bf](https://github.com/dmnktoe/httpjpg/commit/36bf5bff63e02b9589da17f34d04ddabeaa5dade))
* update react + next ([#468](https://github.com/dmnktoe/httpjpg/issues/468)) ([aabc2f7](https://github.com/dmnktoe/httpjpg/commit/aabc2f704f4ac4a43f9042faa2f24e8e3a7ccd59))

## [2.11.1](https://github.com/dmnktoe/httpjpg/compare/v2.11.0...v2.11.1) (2026-10-13)


### Changed

* weekly cleanup for env docs, catalog, storybook intro, studio toolbar ([#492](https://github.com/dmnktoe/httpjpg/issues/492)) ([27b0e7c](https://github.com/dmnktoe/httpjpg/commit/27b0e7c1806ba1dbde5f20084450fdf42cd9968c))


### Dependencies

* update actions/create-github-app-token digest to 64ab729 ([#493](https://github.com/dmnktoe/httpjpg/issues/493)) ([9e7d9bb](https://github.com/dmnktoe/httpjpg/commit/9e7d9bb16026f14ba450882fb19880c3016121e2))
* update dev dependencies to ^10.6.2 ([#488](https://github.com/dmnktoe/httpjpg/issues/488)) ([6601e89](https://github.com/dmnktoe/httpjpg/commit/6601e895a8b2e6ffc9262f9afcf40f4d5984c345))
* update production dependencies ([#489](https://github.com/dmnktoe/httpjpg/issues/489)) ([b5f9175](https://github.com/dmnktoe/httpjpg/commit/b5f91750201fcd418feceb5a582e0cd6f85d24c8))

## [2.11.0](https://github.com/dmnktoe/httpjpg/compare/v2.10.1...v2.11.0) (2026-10-12)


### Added

* adopt Next.js 16.4 Cache Components with a typed cache suite ([#476](https://github.com/dmnktoe/httpjpg/issues/476)) ([b9fcc9b](https://github.com/dmnktoe/httpjpg/commit/b9fcc9ba65500d14e23889f8bcbd3d51c811653a))
* **seo:** linked JSON-LD graph, canonicals, image sitemap and llms.txt ([#487](https://github.com/dmnktoe/httpjpg/issues/487)) ([2b8747c](https://github.com/dmnktoe/httpjpg/commit/2b8747c98fbdd5d002a254ef5f0da60e4f333d09))


### Dependencies

* lock file maintenance ([#490](https://github.com/dmnktoe/httpjpg/issues/490)) ([2870800](https://github.com/dmnktoe/httpjpg/commit/28708008ec8853a08cd0accefb16616edaaf8c33))
* update dependency motion to v14 ([#480](https://github.com/dmnktoe/httpjpg/issues/480)) ([be5128e](https://github.com/dmnktoe/httpjpg/commit/be5128e00ab3bf6a651a70a0fc40a29c7ed83422))
* update production dependencies ([#474](https://github.com/dmnktoe/httpjpg/issues/474)) ([bf93b81](https://github.com/dmnktoe/httpjpg/commit/bf93b81609b1e323d4bac99e596420e445f69503))
* update swiper to ^14.3.0 with slideshow loop fix ([#482](https://github.com/dmnktoe/httpjpg/issues/482)) ([1252b64](https://github.com/dmnktoe/httpjpg/commit/1252b64eb982a4accabf7e1be2048acaf4921f55))

## [2.10.1](https://github.com/dmnktoe/httpjpg/compare/v2.10.0...v2.10.1) (2026-10-12)


### Fixed

* **analytics:** enrich Umami events + track nav clicks ([#461](https://github.com/dmnktoe/httpjpg/issues/461)) ([3c5dc25](https://github.com/dmnktoe/httpjpg/commit/3c5dc25b703656508d6de7b1b5234a9246123c3d))
* **consent:** drop duplicate ↗ on cookie policy links ([#464](https://github.com/dmnktoe/httpjpg/issues/464)) ([238df05](https://github.com/dmnktoe/httpjpg/commit/238df056bbe78855d23118c429445c4cfecfa40a))


### Changed

* weekly cleanup for analytics coverage, formatYear, and agent docs ([#471](https://github.com/dmnktoe/httpjpg/issues/471)) ([3073e84](https://github.com/dmnktoe/httpjpg/commit/3073e84dbeca78f5ba862b88f937364dcfc85697))


### Tooling

* group pnpm catalog and toolchain updates in renovate ([#485](https://github.com/dmnktoe/httpjpg/issues/485)) ([41dc84e](https://github.com/dmnktoe/httpjpg/commit/41dc84ee040f6754b3bda54b9236d35ae01a8d06))
* key Playwright browser cache on the Playwright version ([#477](https://github.com/dmnktoe/httpjpg/issues/477)) ([d260d5b](https://github.com/dmnktoe/httpjpg/commit/d260d5b8307e80f3500613dda9f404947d0bf0a3))
* link native iOS reader in README ([#459](https://github.com/dmnktoe/httpjpg/issues/459)) ([27eec01](https://github.com/dmnktoe/httpjpg/commit/27eec0117e278c1e45c1f37ac8fc8a80b6d55a5c)), closes [#458](https://github.com/dmnktoe/httpjpg/issues/458)
* remove Argos visual regression, keep Storybook publish ([#475](https://github.com/dmnktoe/httpjpg/issues/475)) ([a259017](https://github.com/dmnktoe/httpjpg/commit/a2590178a5a7424011f2cce322172d8bc20a68f6))
* save the pnpm store cache from main only ([#481](https://github.com/dmnktoe/httpjpg/issues/481)) ([b4c908f](https://github.com/dmnktoe/httpjpg/commit/b4c908f9926d4fdd5723b6fbfc907d5c6517f9db))


### Dependencies

* update @sentry/nextjs to v11 with PII-free dataCollection ([#483](https://github.com/dmnktoe/httpjpg/issues/483)) ([a04ef5e](https://github.com/dmnktoe/httpjpg/commit/a04ef5ee3709392d06fd1513e3ee05f8317158e2))
* update dependency @types/node to ^24.19.2 ([#473](https://github.com/dmnktoe/httpjpg/issues/473)) ([4d37b96](https://github.com/dmnktoe/httpjpg/commit/4d37b96cb2809f7fa7972c373bb98c33d30917e2))
* update dependency @vitejs/plugin-react to ^6.1.2 ([#478](https://github.com/dmnktoe/httpjpg/issues/478)) ([b1916ee](https://github.com/dmnktoe/httpjpg/commit/b1916ee05691922ae3b1f311ac5a48880add35ea))
* update dependency dotenv to ^18.0.7 ([#466](https://github.com/dmnktoe/httpjpg/issues/466)) ([72ac521](https://github.com/dmnktoe/httpjpg/commit/72ac5212b8346ff1d2db05478926bb117ff69bec))
* update dependency jsdom to ^30.1.2 ([#467](https://github.com/dmnktoe/httpjpg/issues/467)) ([853c54f](https://github.com/dmnktoe/httpjpg/commit/853c54fbe118fccbf10f712e107aa0f05de74b0a))
* update dependency tsx to ^4.23.15 ([#462](https://github.com/dmnktoe/httpjpg/issues/462)) ([b3f8b6a](https://github.com/dmnktoe/httpjpg/commit/b3f8b6aa9e8ddba640d7b1e0028bfcc0ec6a5ca7))
* update dev dependencies ([#469](https://github.com/dmnktoe/httpjpg/issues/469)) ([f6bfa17](https://github.com/dmnktoe/httpjpg/commit/f6bfa1740f09113d9959a5c75225b20e76c3c520))
* update dev dependencies to ^21.2.3 ([#453](https://github.com/dmnktoe/httpjpg/issues/453)) ([3f2ff09](https://github.com/dmnktoe/httpjpg/commit/3f2ff091557a631651b5d4d70c6e94e414258c63))
* update github actions ([#472](https://github.com/dmnktoe/httpjpg/issues/472)) ([e415202](https://github.com/dmnktoe/httpjpg/commit/e415202b475f75863ed272f2b62be040436452fa))
* update pnpm to v11.28.5 ([#463](https://github.com/dmnktoe/httpjpg/issues/463)) ([a17cca3](https://github.com/dmnktoe/httpjpg/commit/a17cca31ba8bfa61aac418e211d02499fe40ab8f))
* update production dependencies ([#465](https://github.com/dmnktoe/httpjpg/issues/465)) ([e8e0f91](https://github.com/dmnktoe/httpjpg/commit/e8e0f916547047fc6274a06bd82f3dc12816bcf1))

## [2.10.0](https://github.com/dmnktoe/httpjpg/compare/v2.9.4...v2.10.0) (2026-09-22)


### Added

* **analytics:** expand Umami/GA event catalog and wire UI surfaces ([#445](https://github.com/dmnktoe/httpjpg/issues/445)) ([4e265b7](https://github.com/dmnktoe/httpjpg/commit/4e265b7265fe59c7a79affea65dc3531a75a5532))
* scatter XP desktop download icons on work pages ([#420](https://github.com/dmnktoe/httpjpg/issues/420)) ([4df12d2](https://github.com/dmnktoe/httpjpg/commit/4df12d246dc0f461addce38155b0f9fce68cfb09))


### Changed

* **analytics:** Umami performance, drop GA, opt-out + cookiedatabase.org ([#455](https://github.com/dmnktoe/httpjpg/issues/455)) ([f7ae831](https://github.com/dmnktoe/httpjpg/commit/f7ae831237f9b5b16a4ca986d1759362dd550b1e))


### Dependencies

* update chromaui/action digest to 6b3c282 ([#452](https://github.com/dmnktoe/httpjpg/issues/452)) ([c85b2b5](https://github.com/dmnktoe/httpjpg/commit/c85b2b5cc90d5cf3923b3feb17d6083072bda44f))

## [2.9.4](https://github.com/dmnktoe/httpjpg/compare/v2.9.3...v2.9.4) (2026-09-22)


### Fixed

* **ui:** keep video poster overlay until playback starts ([#449](https://github.com/dmnktoe/httpjpg/issues/449)) ([b607d57](https://github.com/dmnktoe/httpjpg/commit/b607d5729dc588cbe284982b7f5b1107f0f5cadb))
* **ui:** show video controls when hovering the video center ([#443](https://github.com/dmnktoe/httpjpg/issues/443)) ([c9ee965](https://github.com/dmnktoe/httpjpg/commit/c9ee96517b5ee9f991c185d59034bbbfd7cb5aae))
* **ui:** show video controls while paused and ignore surface clicks ([#448](https://github.com/dmnktoe/httpjpg/issues/448)) ([e6c3a43](https://github.com/dmnktoe/httpjpg/commit/e6c3a432f6662bea35f824f9e66704a5b250cf22))
* **ui:** show video poster while media is still loading ([#450](https://github.com/dmnktoe/httpjpg/issues/450)) ([34a7d13](https://github.com/dmnktoe/httpjpg/commit/34a7d1317f00ac206284385eca595e2056b65e2b))


### Changed

* weekly cleanup for shared ICON_NAMES, story catalog, and agent docs ([#441](https://github.com/dmnktoe/httpjpg/issues/441)) ([8a5f9c9](https://github.com/dmnktoe/httpjpg/commit/8a5f9c9a6da3ce628c53a1242f405e409c4e15fc))


### Dependencies

* lock file maintenance ([#440](https://github.com/dmnktoe/httpjpg/issues/440)) ([772b523](https://github.com/dmnktoe/httpjpg/commit/772b523e1c76822f356b643fe492cdaa2ffbcf9d))
* update dependency @types/node to ^24.13.5 ([#437](https://github.com/dmnktoe/httpjpg/issues/437)) ([97be3fc](https://github.com/dmnktoe/httpjpg/commit/97be3fcb36c03d77e0cfcf819f33e0a2663b222f))
* update dependency @types/node to ^24.13.6 ([#446](https://github.com/dmnktoe/httpjpg/issues/446)) ([4c15927](https://github.com/dmnktoe/httpjpg/commit/4c159275fdcd0f28292de08f391a287a9cf6cab8))
* update dependency dotenv to ^18.0.1 ([#447](https://github.com/dmnktoe/httpjpg/issues/447)) ([4e32179](https://github.com/dmnktoe/httpjpg/commit/4e32179932e2e966b86504262852907f6348e1a8))
* update dependency dotenv to v18 ([#439](https://github.com/dmnktoe/httpjpg/issues/439)) ([71f94ed](https://github.com/dmnktoe/httpjpg/commit/71f94ed468ba28779b1c9b1aa97a505dc7bdfaa2))
* update dependency jsdom to ^30.1.0 ([#438](https://github.com/dmnktoe/httpjpg/issues/438)) ([fd4ada1](https://github.com/dmnktoe/httpjpg/commit/fd4ada1606f11253a7662b54e6e45d813c2a5a79))
* update dependency turbo to ^2.11.2 ([#444](https://github.com/dmnktoe/httpjpg/issues/444)) ([fa8493d](https://github.com/dmnktoe/httpjpg/commit/fa8493d667fa21236f7dace57723e2df276ce7cf))
* update dependency zod to ^4.6.5 ([#434](https://github.com/dmnktoe/httpjpg/issues/434)) ([8afff56](https://github.com/dmnktoe/httpjpg/commit/8afff56767c88e62d3f4ee6b98b2a5c55205c4f8))
* update dev dependencies ([#432](https://github.com/dmnktoe/httpjpg/issues/432)) ([a8bde8a](https://github.com/dmnktoe/httpjpg/commit/a8bde8a8212538235e8a38f2220b87687a2c4ddc))
* update github actions ([#433](https://github.com/dmnktoe/httpjpg/issues/433)) ([ba0f64d](https://github.com/dmnktoe/httpjpg/commit/ba0f64d2c79dc99800d1be1007dd768d7b2d1680))
* update production dependencies ([#436](https://github.com/dmnktoe/httpjpg/issues/436)) ([9ec5639](https://github.com/dmnktoe/httpjpg/commit/9ec5639d7774593016ee9fd40327c9a4d932a27b))

## [2.9.3](https://github.com/dmnktoe/httpjpg/compare/v2.9.2...v2.9.3) (2026-09-16)


### Changed

* weekly cleanup for shared external links, coverage, and story docs ([#429](https://github.com/dmnktoe/httpjpg/issues/429)) ([738a321](https://github.com/dmnktoe/httpjpg/commit/738a321bbf9b8d63aeed55131584a1dd32b53b5e))


### Tooling

* raise coverage to 93% and include credentials and studio ([#415](https://github.com/dmnktoe/httpjpg/issues/415)) ([5fad6f3](https://github.com/dmnktoe/httpjpg/commit/5fad6f3abfb86b8d7ddefb03e539fcbff5f07b8c))


### Dependencies

* lock file maintenance ([#408](https://github.com/dmnktoe/httpjpg/issues/408)) ([f7e3dbb](https://github.com/dmnktoe/httpjpg/commit/f7e3dbbd7c56cb9b9fcc3bf517deae8f95c85858))
* update chromaui/action digest to 259eda5 ([#427](https://github.com/dmnktoe/httpjpg/issues/427)) ([e9f22a0](https://github.com/dmnktoe/httpjpg/commit/e9f22a0c8d73487c7efcd51904cad99e10095251))
* update dev dependencies ([#397](https://github.com/dmnktoe/httpjpg/issues/397)) ([10cfc4d](https://github.com/dmnktoe/httpjpg/commit/10cfc4d7aeffa643bc4d6d168c706e19a439dc0e))
* update github actions ([#430](https://github.com/dmnktoe/httpjpg/issues/430)) ([7b7361a](https://github.com/dmnktoe/httpjpg/commit/7b7361a4154fda0f21543fbd75143835babd4747))
* update node.js to v24.21.0 ([#426](https://github.com/dmnktoe/httpjpg/issues/426)) ([089df42](https://github.com/dmnktoe/httpjpg/commit/089df426db0c501e58d641f74081fb7cf351bb48))
* update pnpm to v11.26.0 ([#428](https://github.com/dmnktoe/httpjpg/issues/428)) ([70d8da8](https://github.com/dmnktoe/httpjpg/commit/70d8da859a3db074316c1163d224194e5476a217))
* update pnpm to v11.27.0 ([#431](https://github.com/dmnktoe/httpjpg/issues/431)) ([68b9b66](https://github.com/dmnktoe/httpjpg/commit/68b9b66595d5211f653ffbf940bd03d46cdc0593))
* update production dependencies ([#395](https://github.com/dmnktoe/httpjpg/issues/395)) ([9133340](https://github.com/dmnktoe/httpjpg/commit/9133340beef02b0a451933ef6d537d8b70b4791d))
* update react + next ([#423](https://github.com/dmnktoe/httpjpg/issues/423)) ([cc69e93](https://github.com/dmnktoe/httpjpg/commit/cc69e934941dd9c93473d37839391dde16501bcb))

## [2.9.2](https://github.com/dmnktoe/httpjpg/compare/v2.9.1...v2.9.2) (2026-09-02)


### Changed

* weekly cleanup for isSafeHref, comparison slider, and footer catalog ([#412](https://github.com/dmnktoe/httpjpg/issues/412)) ([f609b4e](https://github.com/dmnktoe/httpjpg/commit/f609b4eba591d17cece979c5bc9202c563e33639))

## [2.9.1](https://github.com/dmnktoe/httpjpg/compare/v2.9.0...v2.9.1) (2026-09-02)


### Fixed

* **ui:** drop accent tint from the work card arrow and slug link ([#410](https://github.com/dmnktoe/httpjpg/issues/410)) ([c498f8a](https://github.com/dmnktoe/httpjpg/commit/c498f8ab4ee20cc53024bc8eee74aea433dc0e0d))


### Changed

* bold and black `last updated` notice ([#409](https://github.com/dmnktoe/httpjpg/issues/409)) ([0d2d637](https://github.com/dmnktoe/httpjpg/commit/0d2d6371b9d30d1878633cee376a3a8d10a4d9b8))


### Dependencies

* update dependency tsx to ^4.23.13 ([#406](https://github.com/dmnktoe/httpjpg/issues/406)) ([63bb853](https://github.com/dmnktoe/httpjpg/commit/63bb853013cc98d7aa86ac5f95ad834e73301004))
* update react + next to ^16.3.4 ([#407](https://github.com/dmnktoe/httpjpg/issues/407)) ([60d29e5](https://github.com/dmnktoe/httpjpg/commit/60d29e5aa69bd0c2ccd7b30a5389763e32574b75))

## [2.9.0](https://github.com/dmnktoe/httpjpg/compare/v2.8.0...v2.9.0) (2026-09-01)


### Added

* add footer userbars from Storyblok and a Cloudflare line ([#401](https://github.com/dmnktoe/httpjpg/issues/401)) ([1181a56](https://github.com/dmnktoe/httpjpg/commit/1181a56dc0c4d657af1cac110a2e604404e282ac))
* **portfolio:** EN | DE language picker on the CV page ([#365](https://github.com/dmnktoe/httpjpg/issues/365)) ([de136e7](https://github.com/dmnktoe/httpjpg/commit/de136e7c17fc54c2a49d10e76aba8b95113c0a34))
* **ui:** ASCII brutalist image comparison slider ([#358](https://github.com/dmnktoe/httpjpg/issues/358)) ([752a18e](https://github.com/dmnktoe/httpjpg/commit/752a18e202d7734918597465437e1a12b98ef4e6))
* **ui:** tint work chrome with the project accent color ([#405](https://github.com/dmnktoe/httpjpg/issues/405)) ([be50265](https://github.com/dmnktoe/httpjpg/commit/be50265cdde1f5f49b40f940d3a46d3c11d726b1))


### Fixed

* **api:** raise shared rate-limit budget to clear first-load bursts ([#383](https://github.com/dmnktoe/httpjpg/issues/383)) ([40305e9](https://github.com/dmnktoe/httpjpg/commit/40305e9340d9d7176bc47fa2795d1f93107c559f))
* **portfolio:** add psn prefix label to trophy footer widget ([#398](https://github.com/dmnktoe/httpjpg/issues/398)) ([3c27a78](https://github.com/dmnktoe/httpjpg/commit/3c27a78d2c9431597c418e8e261e7903baa45e2b))
* **portfolio:** drop Cloudflare label and center the lockup ([#404](https://github.com/dmnktoe/httpjpg/issues/404)) ([215d08b](https://github.com/dmnktoe/httpjpg/commit/215d08ba87309079799bdd064879f2696b4dc320))
* **portfolio:** restore trophy footer sprite size ([#381](https://github.com/dmnktoe/httpjpg/issues/381)) ([832676b](https://github.com/dmnktoe/httpjpg/commit/832676b65578f6744c47e2f311edccb2ee833b73))
* **ui:** apply Storyblok grid alignment as real CSS ([#368](https://github.com/dmnktoe/httpjpg/issues/368)) ([0658ec0](https://github.com/dmnktoe/httpjpg/commit/0658ec028a2f020b16f35653a711f931f4e93a1c)), closes [#350](https://github.com/dmnktoe/httpjpg/issues/350)
* **ui:** keep slideshow entrance off the skeleton ([#393](https://github.com/dmnktoe/httpjpg/issues/393)) ([9fa135c](https://github.com/dmnktoe/httpjpg/commit/9fa135cb07d39f544771a06af43e06189ab96634))
* **ui:** paint the media skeleton in production builds ([#396](https://github.com/dmnktoe/httpjpg/issues/396)) ([7e4f616](https://github.com/dmnktoe/httpjpg/commit/7e4f616a14c9766d9c5957b27753cd74e8c9b9d7))
* **ui:** reload native video when its source changes ([#382](https://github.com/dmnktoe/httpjpg/issues/382)) ([69d8a9f](https://github.com/dmnktoe/httpjpg/commit/69d8a9fc1dd59c239ad19bb4e885c1ff51ec7025))
* **ui:** start a slideshow's lone video after client-side navigation ([#384](https://github.com/dmnktoe/httpjpg/issues/384)) ([9e2b46a](https://github.com/dmnktoe/httpjpg/commit/9e2b46a98e808f00bf9d449003353e9629e1b541))


### Changed

* **portfolio:** unify the widget route and footer status layers ([#359](https://github.com/dmnktoe/httpjpg/issues/359)) ([ca59eda](https://github.com/dmnktoe/httpjpg/commit/ca59eda354ab7093cfe317f20c49ce0726ca547c))
* **ui:** shrink Cloudflare footer logo to 12px ([#402](https://github.com/dmnktoe/httpjpg/issues/402)) ([88ee299](https://github.com/dmnktoe/httpjpg/commit/88ee299f4e3a97c09429937219c1781f0d12ac32))
* weekly cleanup for studio, formatTime, and Storybook catalog ([#390](https://github.com/dmnktoe/httpjpg/issues/390)) ([f941f62](https://github.com/dmnktoe/httpjpg/commit/f941f62b8478e97902671b9b0363f4467d0f2449))


### Dependencies

* group production updates and fix oxlint compiler rules ([#371](https://github.com/dmnktoe/httpjpg/issues/371)) ([e5eb268](https://github.com/dmnktoe/httpjpg/commit/e5eb2688c0297c62cd339d37872ed5e08b327b33))
* lock file maintenance ([#363](https://github.com/dmnktoe/httpjpg/issues/363)) ([d956337](https://github.com/dmnktoe/httpjpg/commit/d9563378a756284deb295d8acbd0ff0bd558d45e))
* lock file maintenance ([#388](https://github.com/dmnktoe/httpjpg/issues/388)) ([8dfa6ad](https://github.com/dmnktoe/httpjpg/commit/8dfa6ad253c47ccac96f944a28ba384a39954eef))
* update chromaui/action digest to 2a0b63f ([#391](https://github.com/dmnktoe/httpjpg/issues/391)) ([adc9398](https://github.com/dmnktoe/httpjpg/commit/adc9398293addf3052377393b1b04693818f849f))
* update chromaui/action digest to 4cc9881 ([#385](https://github.com/dmnktoe/httpjpg/issues/385)) ([1673140](https://github.com/dmnktoe/httpjpg/commit/16731404d50fdc52a787a4770d9836933ca54a4e))
* update chromaui/action digest to 69be7d8 ([#373](https://github.com/dmnktoe/httpjpg/issues/373)) ([4261852](https://github.com/dmnktoe/httpjpg/commit/42618523d3a740c22102d51cc89c359730aba319))
* update chromaui/action digest to fd5e7e8 ([#354](https://github.com/dmnktoe/httpjpg/issues/354)) ([e6536b6](https://github.com/dmnktoe/httpjpg/commit/e6536b61588675143272dc462947710f8bb3169e))
* update dependency @testing-library/react to ^16.3.3 ([#376](https://github.com/dmnktoe/httpjpg/issues/376)) ([82cd102](https://github.com/dmnktoe/httpjpg/commit/82cd1024415cb0322ca76ee6e0eae2158eb1bd7e))
* update dependency @types/react-dom to ^19.2.5 ([#372](https://github.com/dmnktoe/httpjpg/issues/372)) ([c904400](https://github.com/dmnktoe/httpjpg/commit/c90440090b7785e566b1c548c4d434e056e3eafd))
* update dependency @vitejs/plugin-react to ^6.1.0 ([#361](https://github.com/dmnktoe/httpjpg/issues/361)) ([8613b7e](https://github.com/dmnktoe/httpjpg/commit/8613b7e86a78111e92ef9cdbaca9258f7145853f))
* update dependency @vitejs/plugin-react to ^6.1.1 ([#389](https://github.com/dmnktoe/httpjpg/issues/389)) ([1d24375](https://github.com/dmnktoe/httpjpg/commit/1d24375f0410e13eea6736ba1dc6ec9853807711))
* update dependency motion to ^13.1.1 ([#362](https://github.com/dmnktoe/httpjpg/issues/362)) ([741a691](https://github.com/dmnktoe/httpjpg/commit/741a691b7f33ae67ae060102441c153a17db92dc))
* update dependency oxfmt to ^0.65.0 ([#375](https://github.com/dmnktoe/httpjpg/issues/375)) ([bef8b9e](https://github.com/dmnktoe/httpjpg/commit/bef8b9efe267f20efe16bde660f781f8c3fd29a0))
* update dependency psn-api to ^2.18.1 ([#357](https://github.com/dmnktoe/httpjpg/issues/357)) ([d63d95f](https://github.com/dmnktoe/httpjpg/commit/d63d95f5e8276280d3b60403306fdf0168b50d92))
* update dev dependencies ([#386](https://github.com/dmnktoe/httpjpg/issues/386)) ([f9d83a9](https://github.com/dmnktoe/httpjpg/commit/f9d83a991b0104e5ec3d6d7190685a3e5e2f6875))
* update dev dependencies ([#394](https://github.com/dmnktoe/httpjpg/issues/394)) ([da3c7f9](https://github.com/dmnktoe/httpjpg/commit/da3c7f90ddf09678cc3affcc77bc6aba5ccbf361))
* update node.js to v24.20.0 ([#369](https://github.com/dmnktoe/httpjpg/issues/369)) ([db28a88](https://github.com/dmnktoe/httpjpg/commit/db28a88a177e48ac9b67f990724a69c0318ac7e8))
* update pnpm to v11.22.0 ([#355](https://github.com/dmnktoe/httpjpg/issues/355)) ([f794099](https://github.com/dmnktoe/httpjpg/commit/f7940998a8ce4fc3a6e5a17cf4df872e65b26d3c))
* update pnpm to v11.24.0 ([#370](https://github.com/dmnktoe/httpjpg/issues/370)) ([d570966](https://github.com/dmnktoe/httpjpg/commit/d570966d5ee93da6bb59ad6a6c30e71942f9a265))
* update pnpm to v11.25.0 ([#400](https://github.com/dmnktoe/httpjpg/issues/400)) ([1a3ab60](https://github.com/dmnktoe/httpjpg/commit/1a3ab6076774b2e190cd2bc0a9cdfa6d7b93c8b8))
* update production dependencies ([#377](https://github.com/dmnktoe/httpjpg/issues/377)) ([310392a](https://github.com/dmnktoe/httpjpg/commit/310392a4665dda008d15faafbc13bca9a17a6718))
* update react + next to ^16.3.2 ([#364](https://github.com/dmnktoe/httpjpg/issues/364)) ([776606e](https://github.com/dmnktoe/httpjpg/commit/776606e113dfdc438f43da7d5cc8b01ede3f402a))
* update react + next to ^16.3.3 ([#387](https://github.com/dmnktoe/httpjpg/issues/387)) ([e97cbcc](https://github.com/dmnktoe/httpjpg/commit/e97cbccfd4ac290e006aadad38c5c384f168bed3))
* update vitest monorepo to ^4.1.11 ([#360](https://github.com/dmnktoe/httpjpg/issues/360)) ([890cbbe](https://github.com/dmnktoe/httpjpg/commit/890cbbeda4136b4bfd78d1d6b5233fca0049ff34))

## [2.8.0](https://github.com/dmnktoe/httpjpg/compare/v2.7.0...v2.8.0) (2026-08-18)


### Added

* **storyblok-sync:** add 1920×200 stage banner aspect ratio for video ([#346](https://github.com/dmnktoe/httpjpg/issues/346)) ([defcd00](https://github.com/dmnktoe/httpjpg/commit/defcd001b941f8de36ab6321273b57f7e49c56ec))


### Fixed

* favicon fallback, sideways copyright, and richtext image credits ([#310](https://github.com/dmnktoe/httpjpg/issues/310)) ([4c454dd](https://github.com/dmnktoe/httpjpg/commit/4c454dd3e204c96457cb69b0e213e23da4df7d33))
* **portfolio:** hide cookie banner in Storyblok editor iframes ([#323](https://github.com/dmnktoe/httpjpg/issues/323)) ([ed9a9da](https://github.com/dmnktoe/httpjpg/commit/ed9a9da5e5fc1d28c8ac3b2ad7705575d6a59376))
* **portfolio:** set OG titles in Anton to match Impact headlines ([#319](https://github.com/dmnktoe/httpjpg/issues/319)) ([48e8fca](https://github.com/dmnktoe/httpjpg/commit/48e8fca6e009b2ca8c24eb90f50666287cbd2d6b))
* **portfolio:** stop preloading unused OG image crops ([#309](https://github.com/dmnktoe/httpjpg/issues/309)) ([c60aca3](https://github.com/dmnktoe/httpjpg/commit/c60aca35a10e2c38d227f4965bbebe5ea07e2957))
* **portfolio:** use featured image for related work and show list thumbs ([#312](https://github.com/dmnktoe/httpjpg/issues/312)) ([9fd37b3](https://github.com/dmnktoe/httpjpg/commit/9fd37b3aba06dc77c9098478f8525f4ffe2cfaf8))
* **storyblok-richtext:** apply Storyblok textAlign on paragraphs and headings ([#349](https://github.com/dmnktoe/httpjpg/issues/349)) ([46148c1](https://github.com/dmnktoe/httpjpg/commit/46148c131be6ff708bda08c47337b4e7f487f183))
* **storyblok:** hex colorpicker for work accentColor ([#335](https://github.com/dmnktoe/httpjpg/issues/335)) ([47c5786](https://github.com/dmnktoe/httpjpg/commit/47c5786cb41e871f568cfc4334545892e6835a2d))
* **storybook:** stabilize Argos visuals after migration ([#331](https://github.com/dmnktoe/httpjpg/issues/331)) ([dd69b21](https://github.com/dmnktoe/httpjpg/commit/dd69b21bcda119e55fc849477427173ec47eff55))
* **ui:** keep lightbox images in the frame and walk the page ([#313](https://github.com/dmnktoe/httpjpg/issues/313)) ([2d6a247](https://github.com/dmnktoe/httpjpg/commit/2d6a247bc5f32de7b095401ac7384d5d14f4b79f))
* **ui:** keep work card headlines below page widgets ([#314](https://github.com/dmnktoe/httpjpg/issues/314)) ([36aaeac](https://github.com/dmnktoe/httpjpg/commit/36aaeac26b24fa2c925da1c3450376b3a4d3838e))
* **ui:** respect page dark mode in video loading skeleton ([#347](https://github.com/dmnktoe/httpjpg/issues/347)) ([32be5a6](https://github.com/dmnktoe/httpjpg/commit/32be5a6301ffd676314be97831ff6727713b3d19))
* **video:** external URLs + intrinsic height without aspect ratio ([#345](https://github.com/dmnktoe/httpjpg/issues/345)) ([ae42189](https://github.com/dmnktoe/httpjpg/commit/ae421891a65115e03e69eed3f197ee4565507253))


### Changed

* daily code quality, Storybook docs, and copyright helpers ([#341](https://github.com/dmnktoe/httpjpg/issues/341)) ([c42424b](https://github.com/dmnktoe/httpjpg/commit/c42424bc96b4551cfac057bb51ca29d83d2740d5))
* default feature flags to false and rename groq → ai ([#322](https://github.com/dmnktoe/httpjpg/issues/322)) ([96681cf](https://github.com/dmnktoe/httpjpg/commit/96681cf0e8ceb18ae5bb1235984964299ae8c017))
* **ui:** remove affiliate credit from the footer ([#352](https://github.com/dmnktoe/httpjpg/issues/352)) ([806b523](https://github.com/dmnktoe/httpjpg/commit/806b523821ac94bb14ec6bc7eb7f657b288e3ae5))


### Tooling

* move Argos visual testing badge under social links ([#330](https://github.com/dmnktoe/httpjpg/issues/330)) ([47c770e](https://github.com/dmnktoe/httpjpg/commit/47c770e6d54ff18ce590c651de8916a4efce50b1))
* switch storybook visual regression to Argos ([#320](https://github.com/dmnktoe/httpjpg/issues/320)) ([dcca94d](https://github.com/dmnktoe/httpjpg/commit/dcca94d84ffedaa73f3c2fde5a71b99390c5a667))


### Dependencies

* lock file maintenance ([#340](https://github.com/dmnktoe/httpjpg/issues/340)) ([51ceb1a](https://github.com/dmnktoe/httpjpg/commit/51ceb1a2d2eee33aee22acf13326d3e007447964))
* update dependency @arcjet/next to ^1.10.0 ([#321](https://github.com/dmnktoe/httpjpg/issues/321)) ([32367e4](https://github.com/dmnktoe/httpjpg/commit/32367e4239e15dbabf6abb29b2abf9b91078e9e1))
* update dependency @storyblok/react to ^7.3.0 ([#337](https://github.com/dmnktoe/httpjpg/issues/337)) ([e5cf937](https://github.com/dmnktoe/httpjpg/commit/e5cf93722b67e40bc09f825752afda41ff5f51bc))
* update dependency @storyblok/schema to ^0.4.0 ([#338](https://github.com/dmnktoe/httpjpg/issues/338)) ([1fb7d77](https://github.com/dmnktoe/httpjpg/commit/1fb7d77b827b8e9ecff3dab812febc875928be9b))
* update dependency storyblok-js-client to ^7.7.4 ([#336](https://github.com/dmnktoe/httpjpg/issues/336)) ([d5d3bd6](https://github.com/dmnktoe/httpjpg/commit/d5d3bd6e45001304ceeac94cf1bf5ce97f6f18c3))
* update dependency turbo to ^2.10.10 ([#342](https://github.com/dmnktoe/httpjpg/issues/342)) ([60b84d1](https://github.com/dmnktoe/httpjpg/commit/60b84d1ebef09604fe87dffe76d3e45cccb00f45))
* update react + next to ^16.3.1 ([#339](https://github.com/dmnktoe/httpjpg/issues/339)) ([830894c](https://github.com/dmnktoe/httpjpg/commit/830894cc4262b6bda1aa9622772c65db6368acee))

## [2.7.0](https://github.com/dmnktoe/httpjpg/compare/v2.6.1...v2.7.0) (2026-08-14)


### Added

* **portfolio:** list view for related work behind an ascii toggle ([#300](https://github.com/dmnktoe/httpjpg/issues/300)) ([8974ded](https://github.com/dmnktoe/httpjpg/commit/8974dede116bd4a700053b9e81122d2a1707c41b))
* **portfolio:** offer the source an answer cites as a destination ([#294](https://github.com/dmnktoe/httpjpg/issues/294)) ([160e041](https://github.com/dmnktoe/httpjpg/commit/160e041fa8c8a5ad7f3445b555ee31ec6bb7eea7))
* **portfolio:** related work from shared tags ([#290](https://github.com/dmnktoe/httpjpg/issues/290)) ([99a0b2f](https://github.com/dmnktoe/httpjpg/commit/99a0b2f3446a03be145a4942acd7c7a34beac2d1))
* show Storyblok asset source below image copyright ([#303](https://github.com/dmnktoe/httpjpg/issues/303)) ([f6b218c](https://github.com/dmnktoe/httpjpg/commit/f6b218cdae88472264180758ed7f63a9ca7b9f32))
* **storyblok-sync:** type schemas with @storyblok/schema and validate before push ([#260](https://github.com/dmnktoe/httpjpg/issues/260)) ([8eb61bb](https://github.com/dmnktoe/httpjpg/commit/8eb61bb9c7fbff5778c3178f32debc5a316200c1))
* **storyblok:** a button group blok for stacking calls to action ([#295](https://github.com/dmnktoe/httpjpg/issues/295)) ([e59dabe](https://github.com/dmnktoe/httpjpg/commit/e59dabe38d64924e804da67218028ba2b3e0110c))
* **storyblok:** a controlled vocabulary for work tags ([#288](https://github.com/dmnktoe/httpjpg/issues/288)) ([64359a3](https://github.com/dmnktoe/httpjpg/commit/64359a3022a0490e2d834ea3b3fd3ee4e6af2dad))
* **storyblok:** add a Show in iOS-App toggle to the work schema ([#281](https://github.com/dmnktoe/httpjpg/issues/281)) ([eddd287](https://github.com/dmnktoe/httpjpg/commit/eddd2877b3fe24d8cc7a1e704b826952d2aeccea))
* **storyblok:** add the Interface and General config tabs on top of main ([#280](https://github.com/dmnktoe/httpjpg/issues/280)) ([b3e2501](https://github.com/dmnktoe/httpjpg/commit/b3e250150e2451d26a781f7b9749286419d0109a))
* **ui:** a lightbox that opens images and video at full size ([#302](https://github.com/dmnktoe/httpjpg/issues/302)) ([2ec0480](https://github.com/dmnktoe/httpjpg/commit/2ec04807e3a86c7863c663e844d5dcb33a6a806d))
* **ui:** fade a theme-aware scroll veil in behind the header ([#264](https://github.com/dmnktoe/httpjpg/issues/264)) ([5640a57](https://github.com/dmnktoe/httpjpg/commit/5640a578a65b28a776e049f47d20ea1c306f89e8))
* **ui:** rebuild the work-list tag filter on data instead of the DOM ([#289](https://github.com/dmnktoe/httpjpg/issues/289)) ([a1721be](https://github.com/dmnktoe/httpjpg/commit/a1721be40a41ec561f3cfb1432da8570dfd91433))
* **ui:** show a link-glyph favicon fallback when offline ([#306](https://github.com/dmnktoe/httpjpg/issues/306)) ([6085d77](https://github.com/dmnktoe/httpjpg/commit/6085d771ab558a4ac800bae6e3c3b3f44510ebab))
* **ui:** show a tooltip on the mini player record ([#277](https://github.com/dmnktoe/httpjpg/issues/277)) ([1b6742a](https://github.com/dmnktoe/httpjpg/commit/1b6742aa26138d9b47d54c2e1e9cbe975e9db0fa))


### Fixed

* **now-playing:** follow the page theme, and read colours through colorthief's own API ([#298](https://github.com/dmnktoe/httpjpg/issues/298)) ([31ca524](https://github.com/dmnktoe/httpjpg/commit/31ca5244723a30f5f5766872cc1537fadf9c8685))
* **portfolio:** cut related work images to card size ([#296](https://github.com/dmnktoe/httpjpg/issues/296)) ([fcd0da0](https://github.com/dmnktoe/httpjpg/commit/fcd0da0130d56353506eeaa355c89e2f4b8ff07d))
* **portfolio:** hide the cookie banner inside the Storyblok editor ([#301](https://github.com/dmnktoe/httpjpg/issues/301)) ([07abee4](https://github.com/dmnktoe/httpjpg/commit/07abee4fd4b5481692d27a74ce4d3c543f8deea4))
* **storybook:** mock next/navigation so stories render again ([#297](https://github.com/dmnktoe/httpjpg/issues/297)) ([db63b1d](https://github.com/dmnktoe/httpjpg/commit/db63b1d86fb7336401ca8f7b09b1334f76e0e427))
* **ui:** display work counts on tag filter chips with decorative glyphs ([#299](https://github.com/dmnktoe/httpjpg/issues/299)) ([d65320e](https://github.com/dmnktoe/httpjpg/commit/d65320ec7bdeb0bddfa190ca92a1016f771f721d))
* **ui:** place the tooltip with floating-ui and keep the mini player out of the header's line height ([#282](https://github.com/dmnktoe/httpjpg/issues/282)) ([25b1360](https://github.com/dmnktoe/httpjpg/commit/25b1360bd8d2f39d976d058254d45cdfdd1daa8e))
* **ui:** stop header veil flicker when closing the mobile menu ([#305](https://github.com/dmnktoe/httpjpg/issues/305)) ([cc2c323](https://github.com/dmnktoe/httpjpg/commit/cc2c323c232d344f622b753a0136fdc7ca4e3d23))


### Changed

* remove dead code and modularize the header nav and slideshow ([#308](https://github.com/dmnktoe/httpjpg/issues/308)) ([37c53fb](https://github.com/dmnktoe/httpjpg/commit/37c53fb7df4ede42096a92563a424012b3075bb1))
* **storyblok-utils:** widen extractPlainText to the shared richtext node type ([#304](https://github.com/dmnktoe/httpjpg/issues/304)) ([fa427b6](https://github.com/dmnktoe/httpjpg/commit/fa427b6a8b8c9343208f939307202cff0810a583))
* **ui:** one Tag primitive behind every chip ([#287](https://github.com/dmnktoe/httpjpg/issues/287)) ([6cf53fa](https://github.com/dmnktoe/httpjpg/commit/6cf53fa557c8463f3516d43281f9a821dc2e2705))


### Tooling

* **e2e:** fix the locale assertions and the mock config fixture ([#283](https://github.com/dmnktoe/httpjpg/issues/283)) ([3266ac9](https://github.com/dmnktoe/httpjpg/commit/3266ac9ccd30783f8d05b4464429bb9dd27b50f9))
* let a story's first baseline pass the visual gate ([#307](https://github.com/dmnktoe/httpjpg/issues/307)) ([be60f24](https://github.com/dmnktoe/httpjpg/commit/be60f2422782c32fe21a346d6852b7cc5f7dd5ba))
* **storybook:** move visual regression off Chromatic, keep publishing there ([#284](https://github.com/dmnktoe/httpjpg/issues/284)) ([6983002](https://github.com/dmnktoe/httpjpg/commit/69830026c2992d1f7038bb8dddf3d852942e2c22))
* update readme badges style ([bee2ac5](https://github.com/dmnktoe/httpjpg/commit/bee2ac5606c6cd8e5a7222ca51ed63d8d9674cda))


### Dependencies

* lock file maintenance ([#276](https://github.com/dmnktoe/httpjpg/issues/276)) ([a078eea](https://github.com/dmnktoe/httpjpg/commit/a078eeaf7d62ef198d0761f094af5a66e5549ec5))
* update dependency @sentry/nextjs to ^10.69.0 ([#254](https://github.com/dmnktoe/httpjpg/issues/254)) ([3639c46](https://github.com/dmnktoe/httpjpg/commit/3639c4632dbfb84e1a523bdc5c83d159e5b5cbab))
* update dependency @sentry/nextjs to ^10.69.0 ([#266](https://github.com/dmnktoe/httpjpg/issues/266)) ([e33e7af](https://github.com/dmnktoe/httpjpg/commit/e33e7afcbd00327e36131316153c7ee1e28b0337))
* update dependency @sentry/nextjs to ^10.70.0 ([#272](https://github.com/dmnktoe/httpjpg/issues/272)) ([9b08a6e](https://github.com/dmnktoe/httpjpg/commit/9b08a6e9af18ee6b53e4297e1ed6c107ff42a028))
* update dependency @storyblok/react to ^7.2.4 ([#255](https://github.com/dmnktoe/httpjpg/issues/255)) ([b7ec350](https://github.com/dmnktoe/httpjpg/commit/b7ec350c1270bda85dfa5f82a500c4d333d41346))
* update dependency @t3-oss/env-nextjs to ^0.13.11 ([#256](https://github.com/dmnktoe/httpjpg/issues/256)) ([803c5b2](https://github.com/dmnktoe/httpjpg/commit/803c5b24b11272aa06ce5b4502d6895e846cfeec))
* update dependency @testing-library/jest-dom to ^7.0.1 ([#270](https://github.com/dmnktoe/httpjpg/issues/270)) ([39287f1](https://github.com/dmnktoe/httpjpg/commit/39287f10bff479c9bd1a67d851abd806832ec31f))
* update dependency @testing-library/react to ^16.3.2 ([#257](https://github.com/dmnktoe/httpjpg/issues/257)) ([784db1f](https://github.com/dmnktoe/httpjpg/commit/784db1f57ca3225080e15909d1b46513f94440cb))
* update dependency @vitejs/plugin-react to ^6.0.5 ([#258](https://github.com/dmnktoe/httpjpg/issues/258)) ([606a43a](https://github.com/dmnktoe/httpjpg/commit/606a43afbeeb8e5c196902df872dc666def0eb84))
* update dependency motion to ^13.1.0 ([#226](https://github.com/dmnktoe/httpjpg/issues/226)) ([c566606](https://github.com/dmnktoe/httpjpg/commit/c566606bbe7b495a1663d9a5c64f5f3862df1ca3))
* update dependency sharp to ^0.35.3 ([#259](https://github.com/dmnktoe/httpjpg/issues/259)) ([b81271e](https://github.com/dmnktoe/httpjpg/commit/b81271e5d1cb2d7c8d5d258984235ecb8876fecb))
* update dependency storyblok-js-client to ^7.7.3 ([#262](https://github.com/dmnktoe/httpjpg/issues/262)) ([6669101](https://github.com/dmnktoe/httpjpg/commit/666910161a8bdf9bd01d2ba0fa8cc6cd239b726d))
* update dependency swiper to ^14.1.0 ([#269](https://github.com/dmnktoe/httpjpg/issues/269)) ([44c699c](https://github.com/dmnktoe/httpjpg/commit/44c699c3f3bf638f11fe366cfe1206a90797d804))
* update dependency tsx to ^4.23.11 ([#263](https://github.com/dmnktoe/httpjpg/issues/263)) ([9015f49](https://github.com/dmnktoe/httpjpg/commit/9015f49d479bf9dbade50b32da08f73e6f6a3ace))
* update dependency tsx to ^4.23.12 ([#271](https://github.com/dmnktoe/httpjpg/issues/271)) ([ffcb2aa](https://github.com/dmnktoe/httpjpg/commit/ffcb2aadeb4cb8a0f42930d889b5ded22ba9855d))
* update dependency turbo to ^2.10.9 ([#273](https://github.com/dmnktoe/httpjpg/issues/273)) ([03004de](https://github.com/dmnktoe/httpjpg/commit/03004ded2b7d3420c69ec56de5373509ceed38db))
* update dependency typescript to v7 ([#275](https://github.com/dmnktoe/httpjpg/issues/275)) ([faaba1f](https://github.com/dmnktoe/httpjpg/commit/faaba1f6a6a4cc64f9830b8695aa03d9658193b6))
* update dependency zod to ^4.4.3 ([#267](https://github.com/dmnktoe/httpjpg/issues/267)) ([d4b84a7](https://github.com/dmnktoe/httpjpg/commit/d4b84a7414a2f51d482517204e1983481fb0b75b))
* update dev dependencies ([#286](https://github.com/dmnktoe/httpjpg/issues/286)) ([5cf703e](https://github.com/dmnktoe/httpjpg/commit/5cf703edd9b5ec718a312b385aa49073e5a3b9f2))
* update dev dependencies ([#293](https://github.com/dmnktoe/httpjpg/issues/293)) ([09e78c0](https://github.com/dmnktoe/httpjpg/commit/09e78c094377a35309cca2d5a023b52494f1f9bc))
* update pnpm to v11.21.0 ([#274](https://github.com/dmnktoe/httpjpg/issues/274)) ([8920935](https://github.com/dmnktoe/httpjpg/commit/89209353e998c33946dab3b1bb78b739e99288f3))

## [2.6.1](https://github.com/dmnktoe/httpjpg/compare/v2.6.0...v2.6.1) (2026-08-10)


### Dependencies

* **deps:** update pnpm to v11 ([#200](https://github.com/dmnktoe/httpjpg/issues/200)) ([c61119a](https://github.com/dmnktoe/httpjpg/commit/c61119add4d93162602894f179aa300de0acb1d8))
* update node.js to v24 ([#199](https://github.com/dmnktoe/httpjpg/issues/199)) ([8508249](https://github.com/dmnktoe/httpjpg/commit/8508249c6a751f8ee136966df448b1e45b42f41b))

## [2.6.0](https://github.com/dmnktoe/httpjpg/compare/v2.5.0...v2.6.0) (2026-08-10)


### Added

* **favicon:** serve favicons from an own proxy instead of Google s2 ([#219](https://github.com/dmnktoe/httpjpg/issues/219)) ([4a2b901](https://github.com/dmnktoe/httpjpg/commit/4a2b90194b35dc1a2f12b5bf5e2ea6bf37fd0073))
* **search:** add Groq-powered site search and ask palette ([#222](https://github.com/dmnktoe/httpjpg/issues/222)) ([5722408](https://github.com/dmnktoe/httpjpg/commit/57224082772d7b282fd416841b22931800d0fba4))
* **search:** show a media strip of page thumbnails in the command palette ([#227](https://github.com/dmnktoe/httpjpg/issues/227)) ([bdb2476](https://github.com/dmnktoe/httpjpg/commit/bdb2476737c7ff7abf94e7f59c00a7f57c1322e2))
* **ui:** blend the work card headline into the slideshow ([#221](https://github.com/dmnktoe/httpjpg/issues/221)) ([59ea236](https://github.com/dmnktoe/httpjpg/commit/59ea236eddd7e1cf1b78d6a46767a48cb0a5653e))
* **ui:** page-wide music player that survives a page change ([#230](https://github.com/dmnktoe/httpjpg/issues/230)) ([039e037](https://github.com/dmnktoe/httpjpg/commit/039e037f95434937e25946845f5c2bc9f4a36b4c))


### Fixed

* **now-playing:** stop the missing-premium poll from spamming the console ([#228](https://github.com/dmnktoe/httpjpg/issues/228)) ([c647e67](https://github.com/dmnktoe/httpjpg/commit/c647e67c722d8b2d224b4590ff9aab8e2034ddf8))
* **slideshow:** preload adjacent slides so clicking next is not blank ([#223](https://github.com/dmnktoe/httpjpg/issues/223)) ([25f01a6](https://github.com/dmnktoe/httpjpg/commit/25f01a6e732a8a45dd5c12b48e975629d09b1b64))
* **ui:** hold the mobile menu scroll lock on iOS ([#224](https://github.com/dmnktoe/httpjpg/issues/224)) ([d34733f](https://github.com/dmnktoe/httpjpg/commit/d34733f2fc0e3f6295f23a1c0ebc9bf32b4041f0))
* **ui:** hold the scroll lock from &lt;html&gt; and unfreeze the work carousel ([#229](https://github.com/dmnktoe/httpjpg/issues/229)) ([b0a3b4d](https://github.com/dmnktoe/httpjpg/commit/b0a3b4d25bab6e6961eaabf924f99db25e68449d))
* **ui:** stop the mini player record when playback stops ([#235](https://github.com/dmnktoe/httpjpg/issues/235)) ([6f77700](https://github.com/dmnktoe/httpjpg/commit/6f77700a9321e4ab9e2c85b9e7dfbd9bed605e75))
* **widgets:** stop the discogs footer line wrapping on narrow viewports ([#225](https://github.com/dmnktoe/httpjpg/issues/225)) ([d67c4eb](https://github.com/dmnktoe/httpjpg/commit/d67c4eb4fce6bd1d4006acabb79301ef9d65bb70))


### Changed

* consolidate root tooling configs under tools/ ([#244](https://github.com/dmnktoe/httpjpg/issues/244)) ([fde2504](https://github.com/dmnktoe/httpjpg/commit/fde25045fde1d8ff615fcd9415cf94b1a89b2a6d))
* **ui:** drop the work card headline blend ([#231](https://github.com/dmnktoe/httpjpg/issues/231)) ([543fb54](https://github.com/dmnktoe/httpjpg/commit/543fb543c57c5c2bdcb2c966d9cfd873db92bb8f))


### Tooling

* cut the renovate config down to a handful of groups ([#243](https://github.com/dmnktoe/httpjpg/issues/243)) ([032be4f](https://github.com/dmnktoe/httpjpg/commit/032be4f1a53a0e2ecfeb3185bd400f2fc00c6956))
* **github:** restyle the pull request template to match the readme ([#233](https://github.com/dmnktoe/httpjpg/issues/233)) ([13dd0a7](https://github.com/dmnktoe/httpjpg/commit/13dd0a739713b0415fe208c5bc640e845a352942))
* pin dependency versions instead of preserving semver ranges ([#232](https://github.com/dmnktoe/httpjpg/issues/232)) ([dcf8618](https://github.com/dmnktoe/httpjpg/commit/dcf8618dcd11b3ac63f970eee65ede990557dfcf))


### Dependencies

* **deps:** update dependency motion to v13 ([#192](https://github.com/dmnktoe/httpjpg/issues/192)) ([77919a3](https://github.com/dmnktoe/httpjpg/commit/77919a3c44699b87640c91d0ec8dd68cf3b0b2ca))
* update dependency @arcjet/next to ^1.9.1 ([#252](https://github.com/dmnktoe/httpjpg/issues/252)) ([5a8f2bb](https://github.com/dmnktoe/httpjpg/commit/5a8f2bbe3970f119809292f47d25d4d746a0d48f))
* update dependency dotenv to ^17.4.2 ([#245](https://github.com/dmnktoe/httpjpg/issues/245)) ([c7bbdca](https://github.com/dmnktoe/httpjpg/commit/c7bbdca2cc5d0076584c89bbe2a9bd9656882243))
* update dependency jsdom to ^30.0.1 ([#246](https://github.com/dmnktoe/httpjpg/issues/246)) ([f5f96a6](https://github.com/dmnktoe/httpjpg/commit/f5f96a6b7414724134bb043768f76197b9ccaf2e))
* update dependency react-draggable to ^4.7.1 ([#247](https://github.com/dmnktoe/httpjpg/issues/247)) ([210d696](https://github.com/dmnktoe/httpjpg/commit/210d6968c2e406cc6d85dcd12eb5d18df0441819))
* update dev dependencies ([#248](https://github.com/dmnktoe/httpjpg/issues/248)) ([52a30ee](https://github.com/dmnktoe/httpjpg/commit/52a30ee858d71faa0e01e8bc982df2419aa233f8))
* update github actions ([#251](https://github.com/dmnktoe/httpjpg/issues/251)) ([3220574](https://github.com/dmnktoe/httpjpg/commit/3220574b132d33c9a9daf5f412df893933ffff8f))
* update react + next ([#250](https://github.com/dmnktoe/httpjpg/issues/250)) ([e391e99](https://github.com/dmnktoe/httpjpg/commit/e391e998f5f7cc451a76a85e46228fd1249327de))
* update vitest monorepo to ^4.1.10 ([#249](https://github.com/dmnktoe/httpjpg/issues/249)) ([446d531](https://github.com/dmnktoe/httpjpg/commit/446d531db851ff685e8398499058feea1e920e72))

## [2.5.0](https://github.com/dmnktoe/httpjpg/compare/v2.4.2...v2.5.0) (2026-08-09)


### Added

* **slideshow:** let video slides play through before advancing ([#216](https://github.com/dmnktoe/httpjpg/issues/216)) ([dcd57ac](https://github.com/dmnktoe/httpjpg/commit/dcd57acd52bd0441df6b3c8b9832161681606b4e))
* **widgets:** add four footer widgets and an ASCII tooltip ([#218](https://github.com/dmnktoe/httpjpg/issues/218)) ([fc91155](https://github.com/dmnktoe/httpjpg/commit/fc91155c8ca78783bbb891fec1abf2f0d3953b13))

## [2.4.2](https://github.com/dmnktoe/httpjpg/compare/v2.4.1...v2.4.2) (2026-08-09)


### Fixed

* **ui:** keep the mouse trail visible on dark pages ([#214](https://github.com/dmnktoe/httpjpg/issues/214)) ([8b41ad6](https://github.com/dmnktoe/httpjpg/commit/8b41ad646c2f9d9983cb8b1b5f1de18e632b7370))
* **weather:** keep the clock pinned to the site's home timezone ([#212](https://github.com/dmnktoe/httpjpg/issues/212)) ([a8b7324](https://github.com/dmnktoe/httpjpg/commit/a8b7324839ec9532a7d02ddcbc644b1d63669145))


### Tooling

* add a pull request template ([#215](https://github.com/dmnktoe/httpjpg/issues/215)) ([13d0a9e](https://github.com/dmnktoe/httpjpg/commit/13d0a9e866ea6f006dc39d24ac2730040ddd3ebc))

## [2.4.1](https://github.com/dmnktoe/httpjpg/compare/v2.4.0...v2.4.1) (2026-08-08)


### Fixed

* **draft:** stop paging Sentry for rejected preview secrets ([#209](https://github.com/dmnktoe/httpjpg/issues/209)) ([dae2f2f](https://github.com/dmnktoe/httpjpg/commit/dae2f2f76b24cdb741830807773760f1233e3b02))
* **weather:** show night emojis after dark ([#211](https://github.com/dmnktoe/httpjpg/issues/211)) ([3440f7f](https://github.com/dmnktoe/httpjpg/commit/3440f7fe04ca09c7497cd5cc157dfee7cd88e4fe))

## [2.4.0](https://github.com/dmnktoe/httpjpg/compare/v2.3.2...v2.4.0) (2026-08-08)


### Added

* **terminal:** unify dev CLI output across the repo ([#207](https://github.com/dmnktoe/httpjpg/issues/207)) ([0ae5f88](https://github.com/dmnktoe/httpjpg/commit/0ae5f883c1f5f1b44904835bdb22b503a538fbf7))


### Fixed

* **psn:** surface rejected credentials, and add CLIs to renew them ([#206](https://github.com/dmnktoe/httpjpg/issues/206)) ([51adb5a](https://github.com/dmnktoe/httpjpg/commit/51adb5a870d8f8c9c1cecd63bcfb8ae64ca8784f))


### Tooling

* raise coverage thresholds to 85% and cover four e2e contracts ([#208](https://github.com/dmnktoe/httpjpg/issues/208)) ([baa07ab](https://github.com/dmnktoe/httpjpg/commit/baa07abe0445e698852d5cd74c23453a52fa8e4b))


### Dependencies

* update actions/create-github-app-token action to v3 ([#202](https://github.com/dmnktoe/httpjpg/issues/202)) ([5327f1d](https://github.com/dmnktoe/httpjpg/commit/5327f1d4921cce4b26f603a3470ee76a53ea1bf0))

## [2.3.2](https://github.com/dmnktoe/httpjpg/compare/v2.3.1...v2.3.2) (2026-08-08)

### Fixed

- let release-please tag merged release PRs ([#203](https://github.com/dmnktoe/httpjpg/issues/203)) ([a6b2ecd](https://github.com/dmnktoe/httpjpg/commit/a6b2ecd0944b7a696752bf1d907078e4268664b9))

## [2.3.1](https://github.com/dmnktoe/httpjpg/compare/v2.3.0...v2.3.1) (2026-08-08)

### Fixed

- **ui:** keep authored year for Storyblok wall-clock datetimes ([#197](https://github.com/dmnktoe/httpjpg/issues/197)) ([b73e966](https://github.com/dmnktoe/httpjpg/commit/b73e9666cf49dc250a41361313af3bbc2a6f37bb))

### Tooling

- automate release management with release-please ([#195](https://github.com/dmnktoe/httpjpg/issues/195)) ([14bd2ae](https://github.com/dmnktoe/httpjpg/commit/14bd2ae1b6a099e60259da9da9f450ca6b299aed))
- fix the release PR title, header and author identity ([#201](https://github.com/dmnktoe/httpjpg/issues/201)) ([3803c79](https://github.com/dmnktoe/httpjpg/commit/3803c7919fa5ac369ec8a8f7b15947a7340b7a3f))

### Dependencies

- **deps:** update dependency oxfmt to ^0.62.0 ([#191](https://github.com/dmnktoe/httpjpg/issues/191)) ([3a2c64b](https://github.com/dmnktoe/httpjpg/commit/3a2c64bc87ed5bba2664f60458973cad3d08421e))

## [2.3.0] - 2026-08-08

### Added

- **UI / Storyblok-ui**: a badge primitive and a matching CMS blok. `Badge` renders a single external badge image (a shields.io SVG, say) at its natural size with a configurable height and an optional link; `BadgeGroup` lays badges out in a wrapping row; `Badges` takes an `items` array and renders the whole row in one call. The `badges` blok (holding `badge_item` children) exposes vertical alignment, row alignment and badge height on top of the standard spacing tab, and is allowed inside `section`. Documented in Storybook under `Display/Badges`.
- **UI**: a brutalist text-selection marker — selected text now carries the site's own highlight treatment instead of the browser default.

### Fixed

- **Storyblok-richtext**: images inside a richtext field no longer break hydration. A richtext image can be nested in a paragraph, and the old renderer wrapped it in a block `<div>` — invalid inside the resulting `<p>`, which the browser reparents, producing a React #418 hydration error. Images render as phrasing-content `<img>` now, and keep their natural aspect ratio instead of being forced into a 16:9 crop.

- **Storyblok-utils**: `getProcessedImage` no longer leaks the crop mode into the focal filter — a crop like `1200x630/smart` produced an invalid `focal(…:1200x630/smart)` coordinate for any story with a focal point set, silently degrading Open Graph and RSS images. Regression test added.
- **Portfolio**: the branded ASCII 404 screen actually renders now. It lived at the `(portfolio)` group boundary, where the `[...slug]` catch-all's own plain `not-found` boundary always shadowed it; the branded screen moved into the catch-all boundary and the shadowed file is gone.
- **Storyblok-sync**: component and group lookups fail loudly instead of swallowing errors — a transient Management API failure used to make `upsertBlock` re-create (duplicate) every existing component, and `sync-component-groups` had the same duplicate-creating swallow. Group UUIDs are fetched once per run instead of once per group name, `sync-components` exits non-zero when any block fails instead of reporting success, and malformed list responses are rejected instead of being treated as empty (which also created duplicates).
- **UI**: `formatYear` guards invalid dates (no more `"NaN"`) and uses UTC so date-only strings can't shift a year across timezones; the drifted duplicate in `og-work-meta` now delegates to the shared helper. External projects show the external-link icon in both the desktop nav and the mobile menu, matching the websites column, and the desktop header's `www.httpjpg.com` text is now an actual home link (previously the only `/` link in the header was mobile-only).
- **Portfolio**: the dev-mode fallback for unknown bloks works again — `@storyblok/react` v7 ignores a `_fallback` registry key, so `SbMissing` is now wired via `enableFallbackComponent`/`customFallbackComponent`.
- **Spotify / Now-playing**: `useNowPlaying` ignores in-flight responses after unmount or an endpoint change, and `NowPlaying` cancels color extraction and its settle timeout on cleanup — no more stale state or setState-after-unmount warnings.
- **Portfolio**: the Discord API route returns a distinct 503 when the Storyblok config story cannot be loaded, instead of blaming the CMS content for a fetch failure.
- **Observability**: server and edge Sentry init guard like the client — skipped without a DSN, when disabled, or when a client is already initialized.

### Changed

- **CMS**: image widths use an even 10%-step scale (`10%` … `100%`) instead of the previous hand-picked `5/25/33/50/65/75/100`. The old scale mixed quarters, thirds and one-off values, so the editor offered uneven jumps. Values outside the new scale are dropped rather than aliased: any story still holding `5%`, `25%`, `33%`, `65%` or `75%` loses that width and falls back to the layout default, so re-check those images after syncing.
- **Storyblok-ui**: `SbImage` and `SbScrollClipImage` render their caption only when the richtext document has content, matching `SbVideo`.
- **UI**: the work-card description clamp uses Panda's `lineClamp` utility instead of a hand-rolled `-webkit-box` style that needed an `as any` cast.

### Removed

- **Portfolio**: the guessed fallback navigation (`Home`/`CV`/`Feed`, with a `/feed-xml_html` link that 404ed and a `/cv` link that only resolved if such a story happened to exist). The header menu now mirrors the Storyblok config exactly — when the config story is unpublished or the menu is empty, no menu links render and the header's built-in home link keeps the site navigable.
- Dead code across the workspace, each confirmed unused by a repo-wide reference audit: the orphaned `@httpjpg/ui` `styles/global` module and subpath, `getAllSlugs` (storyblok-api), `hasMediaConsent` plus the `OPEN_COOKIE_SETTINGS_EVENT` re-export and `./banner` subpath (consent), the `./google`/`./umami` subpath barrels (analytics), the root and `./sentry` barrels (observability), the unregistered `SbCaption` re-export and `FooterConfig` alias (storyblok-ui), `OverlayPatternName`, the phantom `ImagePreview` `height` prop and `useNowPlaying`'s `refetch` (ui/spotify), unused Storybook option arrays, fixtures and the `addon-links` addon, unused Studio option constants, the dead Spotify OAuth callback route, the unused `config.ui` theme block, and the legacy `text` blok registry alias.
- **Env**: `DISCORD_USER_ID` (the Storyblok config story is the source of truth) and the CI-only `SENTRY_AUTH_TOKEN`/`SENTRY_ORG`/`SENTRY_PROJECT` dropped from the runtime env contract, `turbo.json`, and `.env.example`.
- **Music player**: the no-op `custom` source removed from the UI type, the CMS schema, and Storybook — it rendered nothing; run `sync:components` to update the space.

### Performance

- **Spotify**: the API access token is cached per credential set until shortly before `expires_in` (with in-flight request dedupe), cutting the ~10s now-playing poll from two Spotify requests to one; failures are never cached, and a 401 on a cached token drops the cache and retries once with a fresh token so a revoked token can't pin the widget to errors.

### Tooling

- **CI**: `apps/studio` joins the `build-apps` matrix — it was typechecked and linted but never built, so `next build` regressions shipped uncaught.
- **Docs**: `apps/studio` documented in the CLAUDE.md architecture overview.

### Dependencies

- **Runtime**: `framer-motion` replaced by its successor package `motion`; Swiper migrated to v14; `sharp` to ^0.35.
- **Build & styling**: Panda CSS to v1.12, `oxfmt` to ^0.61, Node.js to 22.23.2, pnpm to 10.34.5.
- **Testing**: jsdom to v30 and `@testing-library/jest-dom` to v7. Note that jsdom 30 resolves `em` to `px` in `getComputedStyle`, so assertions comparing a declared `em` value against `toHaveStyle` need to read the inline style instead.
- **CI actions**: `actions/checkout` v7, `actions/setup-node` v7, `actions/cache` v6, `codecov/codecov-action` v7, `chromaui/action` v18 and `chromatic` v18; Renovate no longer opens standalone digest-bump PRs for GitHub Actions.
- Lockfile maintenance and type-definition refreshes across the workspace.

## [2.2.0] - 2026-07-03

### Added

- **Widgets**: a PlayStation "latest trophy" footer widget — surfaces the most recently earned trophy (tier sprite, game, platform) from Sony's first-party trophy API (`psn-api`, authenticated with an `PSN_NPSSO` token exchanged for cached short-lived auth tokens). Gated behind a `psn_trophy_enabled` Storyblok config flag, and the Discord and Letterboxd footer widgets are now flag-gated too.
- **Security**: baseline security headers on every document response in the edge proxy — `Strict-Transport-Security`, `Referrer-Policy`, `X-Content-Type-Options`, and `Permissions-Policy` — alongside the existing CSP `frame-ancestors` directive. `X-Frame-Options` is intentionally omitted so CSP remains the single source of framing policy and keeps the Storyblok Visual Editor able to embed the site.
- **Now-playing**: the widget now surfaces Spotify Premium-missing and error states — a typed `SpotifyForbiddenError` on 403, an `errorCode` exposed by `useNowPlaying`, and a red "danger" 403/500 artwork state — with matching Storybook stories.
- **UI**: `Video` gains an `objectFit` prop and the Slideshow/Video loading path is hardened — the skeleton resolves on `canplay`/`error` (not just `loadeddata`) so a slow or failed source falls back to the poster, muted autoplay is set imperatively, and `prefers-reduced-motion` is respected (no video or carousel autoplay, paused shimmer). First `Video` tests added.

### Changed

- **Storyblok-richtext**: migrated rich-text rendering to `@storyblok/react` v7 / `@storyblok/richtext` v5. The `richTextResolver<ReactNode>` + tag-keyed `tagRenderers` map is replaced by `createRichTextRenderer` and a node/mark-keyed `components` map, the custom Tiptap image/inline-code extensions are dropped (v5 carries `copyright` natively and treats inline code as a distinct `code` mark), and the v5 `emoji` node is handled inline. The public API (`StoryblokRichText`, `renderStoryblokRichText`, `StoryblokRichTextProps`) is unchanged.
- **Letterboxd**: films are ordered by watched date (newest first) instead of raw feed order, HTML entities in titles are decoded (e.g. `Johnny & Me`), and member likes surface a heart in the widget.

### Fixed

- **Portfolio**: added a root `not-found.tsx` boundary so the home route renders the branded 404 (instead of Next.js's default) when the home story is unpublished or fails to load, and as a global fallback for any unmatched URL routed through the root layout.
- **Widgets**: each footer widget now triggers a single hover preview at one size (1:1 for Discord, 2:3 for Letterboxd) instead of two conflicting previews from the thumbnail and the name.
- **Observability**: the Sentry release now resolves from the build-time `NEXT_PUBLIC_APP_VERSION` (git tag / GitHub release / commit SHA) instead of the unmaintained `npm_package_version` `0.0.0` placeholder, so releases report meaningfully.
- **Spotify**: a 403 (e.g. no Premium) is treated as "nothing playing" rather than throwing, and forbidden playback is no longer logged on every poll.

### Performance

- **API**: CDN cache headers (`public`, `s-maxage` + `stale-while-revalidate`) added to the Discord (30s window) and Letterboxd (5min window) routes, mirroring the Spotify now-playing pattern, so repeat hits are served from the CDN edge instead of always reaching the origin. Error and unconfigured responses stay uncached.

### Tooling

- **Tests**: Vitest coverage thresholds (statements/lines 80%, functions 75%, branches 70%) with html/lcov reporters, plus IntersectionObserver / ResizeObserver / matchMedia stubs in the global setup so UI components mount cleanly under jsdom. New tests fill the lowest-covered areas — every `Sb*` blok and helper in storyblok-ui, storyblok-utils (media/plain-text/presets/preview/responsive), now-playing, spotify color extraction, and ui card/filter/spotify-id.
- **CI**: Codecov bundle analysis wired via Next 16's Turbopack-native `experimental-analyze` and `@codecov/nextjs-webpack-plugin`, with a non-gating CI job uploading the report per PR.
- **CI**: Codecov config tuned for the monorepo — per-package component breakdown (ui, storyblok, integrations, foundations, portfolio), a softened informational patch target, and a components-based comment layout.
- **Chore**: sorted the root config files.

### Dependencies

- `@storyblok/react` `6` → `7` (pulls richtext v5 + `@storyblok/js` 6).
- Node.js updated to `22.23.1`.
- `pnpm` updated to `10.34.4`.
- Panda CSS updated to `1.11.3`.
- `sharp` updated to `^0.35.0`.
- linting & formatting (oxlint + oxfmt) updated — oxfmt `^0.57.0`, group `^0.55.0`.
- type definitions, `codecov/codecov-action` v7, `actions/checkout` v7, `pnpm/action-setup` and `chromaui/action` digests updated, plus lock file maintenance.

## [2.1.1] - 2026-06-04

### Added

- **Portfolio**: Arcjet rate-limiting on the public API routes, throttling abusive traffic to the discord, spotify, and other handlers.
- **Portfolio**: a Letterboxd recently-watched widget surfacing the latest films logged on Letterboxd.
- **Storyblok-sync**: editor previews and field tooltips pushed to the CMS, giving editors inline guidance and live block previews in the Visual Editor.

### Fixed

- **Observability**: web vitals are now reported via browser tracing instead of the errors quota, keeping performance data off the error budget.
- **A11y**: accessible labels added to form controls and canvas interactions.
- **UI**: focus is trapped inside the mobile menu dialog while it is open.
- **UI**: cursor, mouse trail, and marquee now respect `prefers-reduced-motion`.
- **Portfolio**: the CMS-sourced discord user id is validated before the external Lanyard call.
- **UI**: `ImagePreview` no longer hardcodes a 16:9 aspect ratio — it reads the existing `data-preview-ratio` attribute (falling back to 16:9) and an optional `data-preview-width` override, so the Letterboxd poster preview (2:3, sized to 70px → 105px tall) is no longer stretched or oversized.

### Performance

- **Storyblok-sync**: reduced request load during sync to stay under the Storyblok Management API rate limit.

### Tooling

- **CodeRabbit**: a lean CodeRabbit review config.
- **Tests**: coverage for the storyblok api, next cache, and richtext layers, plus the previously-untested portfolio `components/ui` layout components (console-banner, custom-cursor-wrapper, nostalgia-slideshow, preview-notification, scroll-to-top, theme-sync, work-nav) and the `LetterboxdStatus` widget.
- **CI**: JUnit test results uploaded to Codecov Test Analytics (via a dedicated `test:ci` script so the reporter flags reach vitest) for run times, failure rates, and flaky-test detection.
- **CI**: the merge gate is now self-maintaining — a single `contains(needs.*.result, …)` guard covers every dependency automatically, and the aggregate job was renamed to "All checks passed".

### Dependencies

- lock file maintenance.

## [2.1.0] - 2026-06-04

### Added

- **UI**: a `Checkbox` primitive in `@httpjpg/ui` — a pure-monospace tribal indicator (angle brackets holding a diamond mark, `‹ ›` → `‹◆›`) in the accent color. The mark sits in a fixed 1ch slot so the control never changes width between states, the native input is kept for accessibility/keyboard, and a peer focus ring is exposed. Wired into the consent `CookieCategory` (the title becomes a `htmlFor` label) and documented with Storybook stories.

### Tooling

- **Lint**: a custom `panda/sort-properties` oxlint plugin that sorts Panda style properties into a fixed, group-based order (layout → box → flex/grid → sizing → spacing → color/typography → background → border → effects → transform/transition → interactivity). Scoped to `css()`, orders shorthands before their longhands so the resolved cascade never changes, ranks responsive object values by property, recurses into nested objects, and bails safely on spreads, computed keys, and commented objects. Ships with autofix and is tracked in Turbo's global cache inputs (`tools/oxlint/**`).
- **Lint**: applied the `panda/sort-properties` autofix repo-wide (pure property reordering, no behavioral changes) and flipped the rule from warning to error so unsorted Panda style properties now fail CI.

## [2.0.0] - 2026-06-04

### Breaking

- **UI / Buttons**: removed the `outline` and `disabled` button variants entirely (no back-compat). The variant set is now `primary` (blue), `secondary` (neutral grey), `accent` (lime), and `danger` (red), with flat fills and no gradient. The matching Storyblok button + cta schema options were dropped — run `pnpm --filter @httpjpg/storyblok-sync sync:components`.
- **Tokens / CMS**: removed the rose `secondary` color palette from the design tokens and the CMS color datasource. Run `pnpm --filter @httpjpg/storyblok-sync sync:datasources` to drop the Secondary swatches from the live color picker.
- **Work taxonomy**: renamed the binary work split from personal/client to projects/websites — `PERSONAL_TAG`/`CLIENT_TAG` → `PROJECTS_TAG`/`WEBSITES_TAG`, `getRecentWork()` keys → `projectsWork`/`websitesWork`, the Header/Navigation/MobileMenu props, the NavLink recipe variant keys (`personal`/`client` → `projects`/`websites`), and `TAXONOMY_TAGS`. Existing Storyblok stories must be re-tagged (Client → Websites; Personal → Projects or untagged).
- **Consent**: stored consent is now versioned (`CONSENT_VERSION`); older and legacy unversioned cookies are discarded, so every visitor is prompted for a fresh decision. Removed the `window.__openCookieSettings` global and the `ConsentConfig` type; `OPEN_COOKIE_SETTINGS_EVENT` moved to `@httpjpg/ui`.

### Added

- **Analytics**: privacy-first Umami integration alongside Google Analytics — a `UmamiAnalytics` script component, provider-agnostic domain events that fan out to every configured provider, an `umami` consent vendor, and `NEXT_PUBLIC_UMAMI_ID` / `NEXT_PUBLIC_UMAMI_SRC` env. Cookieless and DNT-respecting.
- **Consent**: a `/cookie-policy` page with an inline `CookieCenter` preference manager, a reactive store layer (`useConsent` / `useConsentCategory` / `useVendorConsent` built on `useSyncExternalStore`), an expanded cookie-banner intro with a live count of named third-party services and inline policy links, and a footer Cookie Policy link.
- **UI**: a `danger` button variant, plus Storybook Foundations pages for Z-Index, Border Radius, Opacity, Sizes, and Transitions, and a CookieBanner widget story.

### Changed

- **Analytics**: Google Analytics and Umami now load only behind a single `analytics` consent via a generic `ConsentGate`; neither tracker fires before consent is granted. `@httpjpg/analytics` is now a framework-agnostic leaf (react/next deps moved into the app).
- **UI**: the button and navLink recipes moved to build-time `*.recipe.ts` files colocated with their components, and the dead headline/paragraph recipe duplicates were dropped from `panda.config.ts`. The accent token is now lime green and secondary buttons use the neutral scale.
- **Observability**: explicit Sentry capture added to catch-and-fallback paths that never reach the `onRequestError` hook — the config / recent-work / adjacent-work / last-updated queries, sitemap generation, `generateStaticParams`, the revalidate / discord / spotify route handlers, and the `[...slug]` error boundary.
- **Deps**: `next` is now sourced from the pnpm catalog across packages.

### Fixed

- **Richtext**: the Storyblok Max Width option now controls prose width — ch classes are statically generated from `CMS_OPTIONS.proseMaxWidth`, `none` maps to no constraint, and an unset value defaults to 65ch.
- **UI**: disabled buttons no longer run hover transitions.
- **Consent**: guard the cookie decode against malformed percent-encoding (a bad `%` escape was white-screening the render), seed `CookieCenter` from the store on first render to avoid a flash to defaults, and keep the inline center in sync with the banner.

### Tooling

- **Observability**: added the missing `type-check` script so the package is no longer skipped by `turbo run type-check`.
- **Renovate**: dropped the `scope:` label prefix and the unused `scope:root` label.
- **Tests**: added consent-package unit tests (store, hooks, cookie banner, cookie center) plus `ConsentGate` and `UmamiAnalytics` tests.
- **Refactor**: cleaned up AI-slop patterns across the monorepo — surfaced silent catches, replaced `any` with real types, and converted plain arrow components to function declarations.

### Dependencies

- linting & formatting (oxlint + oxfmt) updated to `^0.53.0`.

## [1.5.0] - 2026-06-03

### Added

- **Studio**: new standalone `apps/studio` Next.js app — a dev-only drag-and-drop grid builder. Previews bloks with the real `@httpjpg/ui` components, a viewport switcher with per-breakpoint span/height, a viewport-scoped inspector covering the full 24-field `BlokSpacing` matrix, localStorage persistence with undo/redo and keyboard shortcuts, grid import via JSON paste or Storyblok fetch, and a collapsible live JSON preview. Each blok is a self-contained plugin, with option lists driven from `CMS_OPTIONS` and tokens.
- **OG**: dynamic editorial Open Graph images extended to every page, keeping the dedicated work layout.
- **UI**: new components — `Accordion`, `Callout`, `CodeBlock`, `Stats`, `ScrollClipImage`, `Icon`, `List`, and `Divider` — each with a matching `Sb*` blok renderer wired to generated blok types.
- **Storyblok**: new content/media/layout blok schemas backing the new components.
- **Storybook**: Utilities playground for the image CDN and `useParallax` hook, a Richtext story with `maxWidth` + tone controls, a native theme toolbar, and a redesigned brutalist Introduction page.

### Changed

- **Storyblok**: dropped `grid.isList` — it was semantically broken and unused.
- **Storybook**: derive Header mock data from shared fixtures.

### Fixed

- **Image overlay**: prevent page overflow without clipping edge decorations, make parallax usable, guard against empty/unknown pattern values, and use an own-property check for pattern validation (ES2021 compatibility).
- **Code block**: clear the copy-reset timeout on unmount.
- **OG**: address review findings — fetch timeout, UTC year, and work prefix.
- **Catch-all route**: treat `api/*` slugs as internal to silence crawler noise.
- **Studio**: grid-aligned guide columns and rows, always-visible resize handles, isolated studio layout, and guards against undefined `siteUrl`.
- **Paragraph**: dark-mode color fix.

### Style

- **Callout**: replace the solid border with a repeating stars pattern.
- **UI**: add ASCII decorators to the new components.
- **Console**: refresh the dev console banner.

### Tooling

- **Renovate**: slimmed the config and added Storyblok, React, Panda CSS, build-tooling, and Next.js dependency groups; swapped the Sentry group for a linting & formatting group (oxlint + oxfmt); dropped the labels-as-code setup.
- **Tests**: added unit tests for `Accordion`, `Callout`, `CodeBlock`, `Stats`, `ScrollClipImage`, `image-overlay`, and `use-parallax`.

### Dependencies

- `concurrently` updated to v10.
- `actions/download-artifact` updated to v8.
- `actions/checkout` digest updated to `df4cb1c`.
- `chromaui/action` digest updated to `d92ea1c`.

## [1.4.0] - 2026-05-30

### Added

- **Storyblok**: codegen pipeline that generates TypeScript types from blok schemas, wired into all `Sb*` components and replacing the manual config types with generated `Sb*Data`. Types are generated on install and no longer tracked in the repo.
- **Work list**: ASCII empty state rendered when no works are present.
- **Footer**: version number now links to the matching GitHub release with an underline-on-hover treatment.

### Changed

- **Footer**: version link moved into the base `Footer` component and `FooterWrapper` eliminated in favor of using `Footer` directly.
- **Config**: fallback navigation updated to Home, CV, Feed.

### Fixed

- **Analytics**: guard the `window.gtag` call with try/catch so a missing or throwing gtag no longer breaks tracking.
- **Work list**: always sync stories state when the work prop changes.
- **Storybook**: stabilized flaky Chromatic visual snapshots.
- **Storyblok UI**: addressed CodeRabbit review findings.

### Tooling

- **CI**: reuse build artifacts in the E2E job instead of rebuilding, using a tar archive to preserve exact paths; fixed tar argument order, artifact action versions (v7), YAML syntax in the extract step, and added verification.
- **Tests**: added unit tests for the storyblok-sync codegen type mapping.
- **Codebase**: aligned with `CLAUDE.md` conventions and removed unused code, dead exports, and verbose comments.

### Dependencies

- `pnpm` updated to v10.34.1.
- `oxfmt` updated to `^0.52.0`.
- `chromaui/action` digest updated to `8ad69a4`.
- `actions/upload-artifact` and `actions/download-artifact` pinned to v7 (digests `043fb46` / `37930b1`).

## [1.3.0] - 2026-05-27

### Added

- **Observability**: web vitals ingestion route (`/api/web-vitals`) with Sentry forwarding for real-user Core Web Vitals monitoring.
- **Observability**: replaced deprecated FID with INP in Google Analytics web vitals tracking.
- **Storybook**: visual regression testing via `@storybook/test-runner` with a dedicated CI job, later replaced `jest-image-snapshot` with Chromatic for cloud-hosted visual diffing.

### Fixed

- **Observability**: enforce body-size limit on actual bytes, cap pathname at the route level, and guard against empty release strings in Sentry reporting.
- **Observability**: hardened Sentry init with missing config guards and added turbo env passthrough for build-time variables.
- **Storybook**: scoped font overrides so they no longer leak outside stories, and emit Typography size CSS utilities.
- **Storyblok richtext**: `maxWidth` prop is now honored instead of silently ignored.

### Tooling

- **CI**: parallelised jobs, scoped secrets per job, pinned GitHub Actions versions, and added smart visual-test skip logic.
- **Storybook**: regrouped stories by function and switched dev to HTTPS (`dev:https`).
- **Tests**: added observability coverage for edge runtime, config resolution, and the web-vitals-reporter module.
- **Docs**: aligned Node version note in `CLAUDE.md` with `.nvmrc` and root `package.json`.

### Dependencies

- `chromaui/action` updated to v17.
- `chromaui/action` digest updated to `1cfa065`.
- `actions/setup-node` digest updated to `48b55a0`.

## [1.2.0] - 2026-05-22

### Added

- **Header**: 16x16 pixelated favicons next to external links in the pages column and in recent personal/client work columns, driven by `externalUrl` and flex-aligned centered.
- **Mobile menu**: animated ASCII tessellation backdrop replaces the previous blur effect.

### Changed

- **Mobile menu**: extracted into subcomponents, brutalist panel border, then dropped the panel border in favor of a flush-right thin divider with boosted pattern visibility.
- **Footer**: reordered sections — copyright now sits above the stars divider with an inline metadata line.
- **Header**: navigation style consts renamed to `SCREAMING_SNAKE_CASE`, pages-column nav items restored to inline text flow, favicons placed after the year in recent work columns.
- **Workcard**: title now uses the headline font.
- **Preview badge**: bottom offset bumped from `4` → `12`.

### Fixed

- **Mobile menu**: Safari 26 chrome tinting mitigation with inline button, 10% transparent backdrop tint with stable scrollbar gutter, unified panel top padding so the close button no longer overlaps content on tablet, auto-close when viewport crosses the `lg` breakpoint, prevent right-edge clip and flicker on toggle, drop `backdrop-filter` on close to restore `100dvh` page heights, body lock via `position: fixed` to preserve scroll position on Safari (later reverted in favor of `overflow: hidden`).
- **Header**: mobile menu button portaled to body so it sits above the preview badge and the open menu, first nav column kept at fixed width on desktop, expanded work columns collapse on route change.
- **Mobile header**: small header stays visible above the open mobile menu.
- **Image preview**: sticky preview now clears on route change.
- **Viewport**: switched page containers to `100dvh` / `100lvh` so Safari toolbars no longer clip content.
- **Footer**: wrapped link `rowGap` now aligns with copyright spacing on mobile.

### Tooling

- **Tests**: covered portfolio `lib` helpers and queries, added regression coverage for the image-preview route-change reset, and relaxed the preview-badge centering tolerance from 6px to 10px.

## [1.1.0] - 2026-05-21

### Added

- **Header**: collapsible work lists with a "less" toggle and a music link surfaced in the intro block.
- **Header**: mobile menu redesigned to mirror the desktop layout.

### Changed

- **UI**: `FloatingPreviewBadge` redesigned as a kawaii frosted-glass pill with unit and E2E coverage.
- **Header**: expanded work-list items float above content instead of pushing the layout, "less" toggle moved to the end of the expanded list, dropdown background dropped, recent-work cap removed.
- **now-playing**: widget hidden on mobile viewports.
- **revalidate**: narration comments stripped from the route handler.
- **tokens**: preview z-index split into `previewBadge` and `previewImage`.

### Fixed

- **Header**: mobile menu now auto-closes on route change.
- **Header**: mobile drawer font size unified at the `sm` breakpoint so tablet sizing matches.
- **Header**: mobile menu button no longer covers the intro block.
- **Header**: music link moved to the end of the intro block to stop layout overlap.
- **Headline / Paragraph**: support justified alignment by dropping `text-wrap: balance` and applying `text-justify: inter-word` on the `justify` variant; `SbHeadline` and `SbParagraph` now route the `CMS_OPTIONS.textAlign` justify option through the recipe (#13).
- **tokens**: preview z-index dropped below mobile menu so the preview badge and notification bar get covered when the menu is open.
- **revalidate**: accept the flat Storyblok webhook payload shape.

### Tooling

- Pinned Node 24 to work around `node:sqlite` errors on Node 23, then aligned the engines field, `.nvmrc`, and CI to read the version from `.nvmrc`.
- Downgraded to pnpm v10 and Node 22.5 for tooling compatibility, then bumped Node to 22.22.3 to satisfy oxlint's engines field; dropped `engines.pnpm` in favour of `packageManager` as the single source of truth.
- Removed automated release tooling (replaced release-please with changesets, then dropped changesets too) in favour of a manual release flow.
- Aligned the repo with the conventions documented in `CLAUDE.md`.

## [1.0.0] - 2026-05-19

First production-ready release.

### Highlights

- **Stack**: Next.js 16 App Router, React 19, TypeScript strict, ESM-only.
- **CMS**: Storyblok-driven content with Visual Editor live-bridge, draft mode, and tag-based cache invalidation via `@httpjpg/storyblok-next`.
- **Styling**: Panda CSS zero-runtime engine consuming `@httpjpg/tokens` design tokens, with semantic light/dark theme switching.
- **Monorepo**: pnpm workspaces + Turbo, 14 internal packages with strict dependency direction (tokens/env → utils → api/next/richtext → ui → storyblok-ui → app).
- **Observability**: Sentry wired through `@httpjpg/observability` for client, server, and edge runtimes.
- **Quality gates**: oxlint + oxfmt, Vitest unit tests, Playwright E2E, commitlint + husky pre-commit hooks, strict TypeScript across all packages.

[1.5.0]: https://github.com/dmnktoe/httpjpg/releases/tag/v1.5.0
[1.4.0]: https://github.com/dmnktoe/httpjpg/releases/tag/v1.4.0
[1.3.0]: https://github.com/dmnktoe/httpjpg/releases/tag/v1.3.0
[1.2.0]: https://github.com/dmnktoe/httpjpg/releases/tag/v1.2.0
[1.1.0]: https://github.com/dmnktoe/httpjpg/releases/tag/v1.1.0
[1.0.0]: https://github.com/dmnktoe/httpjpg/releases/tag/v1.0.0
