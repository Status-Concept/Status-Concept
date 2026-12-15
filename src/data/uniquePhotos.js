// Same dimensions and SHA-256 of decoded RGBA pixels in the source catalogue.
// Group after filtering so alternate names and collection letters remain searchable.
const duplicates = new Map([
  ['8afa86bcd2ed-01.png', '166db134f426-01.png'],
  ['affb08c72c4e-01.png', '166db134f426-01.png'],
  ['26fdb42459e8-01.png', '11309c8e0f2d-01.png'],
  ['3b68d252748c-01.png', '420668794896-01.png'],
  ['f92f7fef8d9a-01.png', '5a80e66164ce-01.png'],
  ['4cc64d9555a0-01.png', '96d0949d7c3e-01.png'],
  ['450c55337b5f-01.png', 'e1b6a6b0bc6b-01.png'],
  ['59ac73fa7306-01.png', '5ddee67aa08e-01.png'],
  ['462fd8d2b70f-03.png', '16b154f94b38-01.png'],
  ['a659e043bbe0-01.png', '16b154f94b38-01.png'],
  ['5ea502274e5b-01.png', 'a2727424ebf1-01.png'],
  ['69e3dc645903-01.png', 'a2727424ebf1-03.png'],
  ['1d387367b9d4-01.png', '42430a1df0c6-01.png'],
  ['7da0a684f1ff-01.png', '76d9292a9635-01.png'],
  ['4c1f846c4b96-01.png', '14cd8c4acfa0-01.png'],
  ['3a511e4f8aa8-01.png', '2b086a10edd2-01.png'],
  ['8861ecc4a57f-01.png', 'b195d97a25a1-01.png'],
  ['08a127189d4f-01.png', '5c9ad5b40914-01.png'],
  ['dab5a7a81318-01.png', '96d0949d7c3e-01.png'],
  ['18a7e8f19c4d-01.png', '35f1a9bce90d-01.png'],
  ['6093dedb93cc-01.png', '166db134f426-01.png'],
  ['536d58facb31-01.png', 'efa5354cd370-01.png'],
  ['3daed85506c4-01.png', '11309c8e0f2d-01.png'],
  ['318055c386fa-03.png', '303586557844-01.png'],
  ['e6ebba862f51-01.png', '8bb7dd5c40b9-01.png'],
  ['6661ace8ebed-01.png', '3842a335e3d0-01.png'],
  ['1b2a00c8273f-01.png', '955ce3deb52a-01.png'],
  ['34bcaeafe8ac-01.png', '71371783a035-01.png'],
  ['5986dd590de8-01.png', '2cffe7e17f3e-01.png'],
  ['762049aaaf37-01.png', '7bd1a805d19d-01.png'],
  ['ae11e9ab1c86-01.png', '5f459e1cdd5c-01.png'],
  ['2c3b3b78e006-01.png', '0135fbd3d527-01.png'],
  ['6effca1c3134-01.png', '37d94d3164da-01.png'],
  ['6effca1c3134-02.png', '6dcc1372dd8a-01.png'],
  ['678deb9e5f34-01.png', 'eb4a37c4af62-01.png'],
  ['759f34f01733-01.png', '278fbfb61158-01.png'],
  ['7c47e7e98e85-01.png', '3fb0a75d8be6-01.png'],
  ['45c6829c57af-02.png', 'f5afc1ba65ed-03.png'],
  ['30d0103c4abd-01.png', 'ea20d6a67dc4-01.png'],
  ['264d2510291e-01.png', '7d2ec16dc4f1-01.png'],
  ['9b75b6dd0a7e-01.png', '16bce5aef232-01.png'],
])

export function uniquePhotos(photos) {
  const seen = new Set()
  return photos.filter(({ id }) => {
    const key = duplicates.get(id) || id
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
