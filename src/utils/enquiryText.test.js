import { expect, it } from 'vitest'
import { enquiryText, isEmail } from './enquiryText'

const enquiry = {
  name: 'Test Visitor', email: 'visitor@example.com', phone: '', interest: 'Outdoor Kitchens',
  message: 'Two modules.\nWith a ceramic top.', product: '',
}

it('writes the enquiry in the language of the page', () => {
  expect(enquiryText(enquiry, false)).toEqual({
    subject: 'Website enquiry — Test Visitor · Outdoor Kitchens',
    body: 'Name: Test Visitor\nEmail: visitor@example.com\nPhone: —\nInterest: Outdoor Kitchens\n\nTwo modules.\nWith a ceramic top.',
  })
  expect(enquiryText(enquiry, true)).toEqual({
    subject: 'Pedido através do site — Test Visitor · Cozinhas de exterior',
    body: 'Nome: Test Visitor\nEmail: visitor@example.com\nTelefone: —\nInteresse: Cozinhas de exterior\n\nTwo modules.\nWith a ceramic top.',
  })
})

it('names the product, or nothing in particular, without an interest', () => {
  expect(enquiryText({ ...enquiry, interest: '', product: 'Teak module' }, true).subject).toBe('Pedido através do site — Test Visitor · Teak module')
  expect(enquiryText({ ...enquiry, name: '', interest: '', product: '' }, false).subject).toBe('Website enquiry — General')
})

it('says what the enquiry is about when the message does not', () => {
  const about = (message, pt) => enquiryText({ ...enquiry, product: 'Teak module', message }, pt).body
  expect(about('How deep is it?', false)).toContain('Interest: Outdoor Kitchens\nAbout: Teak module\n\nHow deep is it?')
  expect(about('Que profundidade tem?', true)).toContain('Interesse: Cozinhas de exterior\nSobre: Teak module\n\nQue')
  expect(about("I'd like a proposal for the Teak module.", false)).not.toContain('About:')
})

it.each(['visitor@example.com', 'maria.silva+casa@exemplo.com.pt', "o'brien@mail-1.example.co.uk", 'A_1@xn--bcher-kva.example', 'joao@cerâmica.pt'])(
  'accepts the address %s', address => expect(isEmail(address)).toBe(true))

it.each(['', 'visitor', 'visitor@example', 'visitor@example.', 'visitor@example.com,', 'maria.@example.com', 'maria..silva@example.com',
  'Maria <maria@example.com>', 'maria silva@example.com', 'maria@exemplo .pt', 'maria@-exemplo.pt', 'joão@example.com', 'a@b.com\nBcc: c@d.com'])(
  'asks to check the address %j', address => expect(isEmail(address)).toBe(false))
