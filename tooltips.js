import { language, tr } from './locale.js'

const copy = (en, pl) => language === 'pl' ? pl : en
const explanations = {
  buy: ['Buy this item at the displayed price.', 'Kup ten przedmiot po podanej cenie.'],
  sell: ['Sell this item for the displayed amount.', 'Sprzedaj ten przedmiot za podaną kwotę.'],
  store: ['Put the selected item into local storage.', 'Odłóż wybrany przedmiot do lokalnego schowka.'],
  take: ['Take this item out of local storage.', 'Zabierz ten przedmiot z lokalnego schowka.'],
  cancel: ['Cancel this choice and return.', 'Anuluj wybór i wróć.'],
  back: ['Return to the previous menu.', 'Wróć do poprzedniego menu.'],
  close: ['Close this menu and return to the game.', 'Zamknij to menu i wróć do gry.'],
  coolant: ['Restore up to 45 hull immediately. This service does not restore link energy.', 'Od razu przywraca do 45 punktów kadłuba. Nie odnawia energii łącza.'],
  'reserve cell': ['Buy a repair cell. Press H later to restore up to 55 hull.', 'Kup ogniwo naprawcze. Użyj H, aby później odzyskać do 55 punktów kadłuba.'],
  'full recovery': ['Restore your hull and link energy at the clinic.', 'Odnów kadłub i energię łącza w klinice.'],
  'repair and recharge': ['Restore hull and link energy at this maintenance bay.', 'Odnów kadłub i energię łącza na tym stanowisku serwisowym.'],
  'clear record': ['Pay to clear your current wanted level.', 'Zapłać, aby skasować obecny poziom pościgu.'],
  recharge: ['Refill your link energy.', 'Uzupełnij energię łącza.'],
  'long range uplink': ['Upgrade the scanner’s link range to 18 metres.', 'Zwiększ zasięg łącza skanera do 18 metrów.'],
  'use item': ['Use the selected consumable from the backpack.', 'Użyj wybranego przedmiotu jednorazowego z plecaka.'],
  'switch hands': ['Select the other hand as your active hand. Shortcut: 7.', 'Wybierz drugą dłoń jako aktywną. Skrót: 7.'],
  stow: ['Move the item from your hand to a free backpack slot.', 'Przenieś przedmiot z dłoni na wolne pole plecaka.'],
  deselect: ['Clear the selection without moving the item.', 'Odznacz przedmiot bez przenoszenia.'],
  'locate bay': ['Mark the local maintenance bay. Open Scrap-Net at the marker to buy or use it.', 'Zaznacz miejscowe stanowisko serwisowe. Otwórz Scrap-Net na miejscu, by je kupić lub z niego skorzystać.'],
  'track main story': ['Restore the main mission and its gold route.', 'Przywróć śledzenie głównej misji i jej złotą trasę.'],
  'clear pin': ['Remove the map waypoint to return to the previous tracked objective.', 'Usuń znacznik mapy, by wrócić do wcześniej śledzonego celu.'],
  'return to main menu': ['Return to the title screen. A save option is available before leaving.', 'Wróć do ekranu tytułowego. Przed wyjściem możesz zapisać grę.'],
  'save progress': ['Save your current campaign progress.', 'Zapisz bieżący postęp kampanii.'],
  'replay hud tour': ['Show the short tutorial for the street HUD again.', 'Pokaż ponownie krótki samouczek interfejsu ulicznego.'],
  'powtórz samouczek': ['Show the short tutorial for the street HUD again.', 'Pokaż ponownie krótki samouczek interfejsu ulicznego.'],
  'first-use tips': ['Toggle the short tips that appear when you discover a feature.', 'Włącz lub wyłącz krótkie wskazówki wyświetlane po odkryciu nowej funkcji.'],
  podpowiedzi: ['Toggle the short tips that appear when you discover a feature.', 'Włącz lub wyłącz krótkie wskazówki wyświetlane po odkryciu nowej funkcji.'],
  'map-find-me': ['Centre the city map on your current position.', 'Wyśrodkuj mapę miasta na swojej pozycji.'],
  'map-garage': ['Set a waypoint to the garage entrance.', 'Wyznacz trasę do wejścia do garażu.'],
  'map-bus-stops': ['View bus arrivals and set a waypoint to a stop.', 'Sprawdź odjazdy autobusów i wyznacz trasę do przystanku.'],
  'map-rail-stations': ['Find a metro or Skyrail platform and mark it on the map.', 'Znajdź peron metra lub kolei miejskiej i zaznacz go na mapie.'],
  'guide-search': ['Find an explanation among the topics you have discovered.', 'Znajdź wyjaśnienie wśród odkrytych tematów.'],
  language: ['Switch the game language between English and Polish.', 'Zmień język gry na angielski lub polski.'],
  'mentor-next': ['Continue to the next tip or dismiss this hint.', 'Przejdź do następnej wskazówki lub zamknij podpowiedź.'],
  'mentor-skip': ['Skip the tutorial and return to play.', 'Pomiń samouczek i wróć do gry.'],
  respawn: ['Recover at the location shown and resume play.', 'Odtwórz się we wskazanym miejscu i wróć do gry.'],
}

export function optionHelp(label, { hint, key, layout, heading } = {}) {
  const name = label.replace(/^◆\s*/, '').split(/\s+(?:₡|\[|\/|•)/)[0].trim().toLowerCase()
  const info = explanations[name]
  let description
  if (layout === 'exchange' && hint && ['buy','sell','store','take'].includes(name)) {
    const item = tr(hint)
    description = {
      buy: copy('Buy one unit at this district’s price: ', 'Kup jedną sztukę po cenie z tej dzielnicy: '),
      sell: copy('Sell one unit at this district’s price: ', 'Sprzedaj jedną sztukę po cenie z tej dzielnicy: '),
      store: copy('Transfer one unit from carried cargo to this bay: ', 'Odłóż jedną sztukę z ładunku do tego schowka: '),
      take: copy('Transfer one unit from this bay to carried cargo: ', 'Zabierz jedną sztukę ze schowka do ładunku: '),
    }[name] + item
  } else if (info) description = copy(...info)
  else if (hint && hint !== label) description = tr(hint)
  else if (/^buy\b/.test(name)) description = copy(...explanations.buy)
  else if (/^sell\b/.test(name)) description = copy(...explanations.sell)
  else if (layout === 'transit') description = copy('Select this stop or destination to see its route.', 'Wybierz przystanek lub cel, aby sprawdzić trasę.')
  else if (layout === 'reply' || layout === 'talk') description = copy('Choose this response to continue the conversation.', 'Wybierz tę odpowiedź, aby kontynuować rozmowę.')
  else if (layout === 'paint') description = copy('Apply this finish to your vehicle.', 'Nałóż ten lakier na pojazd.')
  else if (layout === 'wardrobe') description = copy('Apply this appearance to your character.', 'Ustaw ten wygląd postaci.')
  else if (layout === 'minigames') description = copy('Open this activity and its rules.', 'Otwórz tę atrakcję i sprawdź jej zasady.')
  else if (heading) description = copy('Select in ', 'Wybierz w menu ') + tr(heading) + ': ' + tr(label)
  else description = tr(label)
  return description + (key && /^(?:F(?:[1-9]|1[0-2])|[A-Z]|Esc|Tab|Space|Enter|Shift \+ [A-Z])$/.test(key)
    ? copy(' · Key: ', ' · Klawisz: ') + key : '')
}

export function installTooltips() {
  if (!document.addEventListener) return
  const popup = document.createElement('div')
  popup.id = 'option-tooltip'
  popup.setAttribute('role', 'tooltip')
  const popover = typeof popup.showPopover === 'function'
  if (popover) popup.setAttribute('popover', 'manual')
  popup.hidden = true
  let target = null, timer, keyboard = false

  const control = element => element?.closest?.('button, summary, select, input, [role="button"], [data-tooltip]')
  function hide() {
    clearTimeout(timer)
    if (target) {
      const ids = (target.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== popup.id)
      if (ids.length) target.setAttribute('aria-describedby', ids.join(' '))
      else target.removeAttribute('aria-describedby')
    }
    target = null
    if (!popup.hidden && popover) popup.hidePopover()
    popup.hidden = true
  }
  function show(button) {
    if (button === target) return
    hide()
    if (!button) return
    target = button
    timer = setTimeout(() => {
      if (!button.isConnected || !button.getClientRects().length ||
          button.closest('dialog:not([open]), [hidden]')) return hide()
      const label = button.getAttribute('aria-label') || button.textContent.trim() || button.placeholder
      const info = explanations[button.id]
      const text = button.getAttribute('data-tooltip') || (info && copy(...info)) ||
        tr(button.getAttribute('title') || label || '')
      if (!text) return hide()
      const unavailable=button.getAttribute('data-tooltip-unavailable') || copy('Currently unavailable.', 'Obecnie niedostępne.')
      popup.textContent = button.disabled ? text + ' · ' + unavailable : text
      // The popover shares the top layer with modal menus and does not change their layout.
      ;(popover ? document.body : button.closest('dialog') || document.body).append(popup)
      popup.hidden = false
      if (popover) popup.showPopover()
      const box = button.getBoundingClientRect()
      const width = popup.offsetWidth, height = popup.offsetHeight
      popup.style.left = Math.max(8, Math.min(innerWidth - width - 8, box.left)) + 'px'
      const below = box.bottom + 8
      popup.style.top = (below + height <= innerHeight - 8 ? below : Math.max(8, box.top - height - 8)) + 'px'
      const ids = button.getAttribute('aria-describedby')
      button.setAttribute('aria-describedby', ids ? ids + ' ' + popup.id : popup.id)
    }, keyboard ? 300 : 500)
  }
  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return
    keyboard = false
    show(control(event.target))
  })
  document.addEventListener('pointerout', event => {
    if (target && control(event.target) === target && control(event.relatedTarget) !== target) hide()
  })
  document.addEventListener('focusin', event => { if (keyboard) show(control(event.target)) })
  document.addEventListener('focusout', event => { if (event.target === target) hide() })
  document.addEventListener('pointerdown', () => { keyboard = false; hide() }, true)
  document.addEventListener('keydown', event => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow')) keyboard = true
    if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') hide()
  }, true)
  document.addEventListener('scroll', hide, true)
  document.addEventListener('close', hide, true)
  window.addEventListener('resize', hide)
  window.addEventListener('blur', hide)
}
