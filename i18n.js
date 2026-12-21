/* Garagely translations: English, French and Arabic. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GaragelyI18n = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LANGS = {
    en: { name: 'English', dir: 'ltr', locale: 'en-GB' },
    fr: { name: 'Français', dir: 'ltr', locale: 'fr-FR' },
    ar: { name: 'العربية', dir: 'rtl', locale: 'ar-DZ' }
  };

  var STRINGS = {
    en: {
      pageTitle: 'Garagely: fuel, costs and service reminders',
      tagline: 'Your car, costs and care',
      skipLink: 'Skip to content', sections: 'Sections', chooseCar: 'Choose a car',
      language: 'Language', toggleTheme: 'Switch light or dark', settings: 'Settings',
      close: 'Close', cancel: 'Cancel', undo: 'Undo', undone: 'Undone', save: 'Save', saved: 'Saved', delete: 'Delete', deleted: 'Deleted', edit: 'Edit', done: 'Done',
      overview: 'Overview', log: 'Log', reminders: 'Reminders', stats: 'Stats', trip: 'Trip', add: 'Add',
      optional: 'Optional', or: ' or ', myCar: 'My car',

      emptyTitle: 'Know what your car really costs',
      emptyHint: 'Log your fill-ups and bills as they happen. Garagely works out your real fuel use and cost per kilometre, and tells you before the oil change, insurance or inspection is due.',
      addFirstCar: 'Add your car', trySample: 'Try with a sample car',
      sampleLoaded: 'Added a sample car with a year of history. Delete it any time from Settings.',
      pitchFuel: 'Real fuel economy from full tanks, not the brochure figure',
      pitchService: 'Service reminders by distance or date, whichever comes first',
      pitchCost: 'Running costs by month and category, and per kilometre',

      addCar: 'Add a car', editCar: 'Edit car', deleteCar: 'Delete car', cars: 'Cars',
      carName: 'Name', carNamePh: 'e.g. Family car', make: 'Make', model: 'Model', year: 'Year', plate: 'Number plate',
      fuelType: 'Fuel', fuel_petrol: 'Petrol', fuel_diesel: 'Diesel', fuel_lpg: 'LPG',
      tankSize: 'Tank size', startOdo: 'Odometer now', startOdoHint: 'The reading on the dashboard today.',
      colour: 'Colour', colour_red: 'Red', colour_blue: 'Blue', colour_green: 'Green', colour_amber: 'Amber', colour_graphite: 'Graphite', colour_white: 'White',
      nameNeeded: 'Give the car a name, or its make or model.',
      carAdded: 'Added {name}', carDeleted: 'Deleted {name}',
      deleteCarConfirm: 'Delete {name} and everything logged for it?',

      odometer: 'Odometer', asOf: 'as of {date}', perDay: 'about {d} a day',
      updateOdo: 'Update odometer', updateOdoHint: 'Keeps reminders and your yearly distance right',
      editReading: 'Edit reading', saveReading: 'Save reading', odoReading: 'Odometer reading',
      lastReading: 'Last reading: {odo} on {date}',
      readingWhy: 'A reading now and then, even without filling up, keeps the distance reminders on time.',
      odoSaved: 'Odometer set to {odo}',
      odoNeeded: 'Enter the odometer reading.',
      odoLow: 'That’s lower than {odo} on {date}. Check the reading.',
      odoHigh: 'That’s higher than {odo} logged later, on {date}. Check the reading.',

      fuel: 'Fuel', addFill: 'Add fill-up', editFill: 'Edit fill-up', addFillHint: 'Litres, price and odometer',
      date: 'Date', volume: 'Volume', pricePer: 'Price per {unit}', total: 'Total',
      fullTank: 'Filled to full', fullTankHint: 'Fill to the brim and tick this for an accurate economy figure.',
      missedFill: 'I missed logging a fill-up before this one', missedFillHint: 'That stretch is left out instead of showing a wrong figure.',
      station: 'Station', note: 'Note', partial: 'partial',
      tankShare: 'About {n}% of the tank',
      volumeNeeded: 'Enter how much you put in, or the total and the price.',
      dateNeeded: 'Pick a date.',
      thisTank: 'Saved. This tank: {econ}', fillSaved: 'Saved. Fill up again to see your economy.',
      partialSaved: 'Saved. It counts towards your next full tank.',

      addCost: 'Add expense', editCost: 'Edit expense', addCostHint: 'Service, insurance, parking and more',
      category: 'Category', amount: 'Amount', what: 'What was it', whatPh: 'e.g. Oil and filter',
      amountNeeded: 'Enter the amount.', costSaved: 'Saved {amount}',
      cat_service: 'Service', cat_repair: 'Repair', cat_tyres: 'Tyres', cat_insurance: 'Insurance', cat_tax: 'Road tax',
      cat_inspection: 'Inspection', cat_parking: 'Parking', cat_toll: 'Tolls', cat_wash: 'Wash', cat_fine: 'Fines', cat_other: 'Other',

      reminder: 'Reminder', addReminder: 'Add reminder', editReminder: 'Edit reminder', addReminderHint: 'Oil, insurance, inspection and the like',
      remindersLead: 'Each job is due after a distance or a time, whichever comes first. The date is estimated from how much you drive.',
      job: 'Job', jobName: 'Name', jobNamePh: 'e.g. Spark plugs', jobNameNeeded: 'Give the job a name.',
      job_oil: 'Oil change', job_airFilter: 'Air filter', job_cabinFilter: 'Cabin filter', job_brakes: 'Brake pads',
      job_tyreRotation: 'Tyre rotation', job_timingBelt: 'Timing belt', job_coolant: 'Coolant', job_battery: 'Battery',
      job_insurance: 'Insurance renewal', job_inspectionDue: 'Technical inspection', job_roadTax: 'Road tax', job_custom: 'Something else',
      every: 'Every', months: 'Months', everyHint: 'Fill in one or both.',
      intervalNeeded: 'Give a distance, a number of months, or both.',
      lastDone: 'Last done', lastDoneHint: 'Leave empty if you don’t know. Mark it done next time and the clock starts.',
      everyX: 'Every {x}', monthsN: { one: '{n} month', other: '{n} months' },
      lastDoneOn: 'last done {date}',
      status_overdue: 'Overdue', status_soon: 'Soon', status_ok: 'On track', status_unset: 'Not started',
      attentionN: { one: '{n} reminder needs a look', other: '{n} reminders need a look' },
      dueUnset: 'Mark it done once to start counting.',
      kmLeft: 'in {d}', kmOver: '{d} overdue',
      dateLeft: { one: 'by {date}, tomorrow', other: 'by {date}, in {n} days' },
      dateOver: { one: 'was due {date}, a day ago', other: 'was due {date}, {n} days ago' },
      dueToday: 'due today', aroundDate: 'around {date}',
      likelyDue: 'At your usual pace this is probably due by now.',
      used: 'Used up', markDone: 'Mark done', doneTitle: 'Done: {job}',
      costOptional: 'What it cost ({currency})', costOptionalHint: 'Optional. It’s added to your expenses.',
      doneSaved: '{job} done. {next}',
      nextBoth: 'Next at {odo} or on {date}.', nextAt: 'Next at {odo}.', nextOn: 'Next on {date}.',
      reminderAdded: 'Added {job}', noReminders: 'No reminders yet.',
      quickAdd: 'Start with one of these:',
      comingUp: 'Coming up', allReminders: 'All reminders', allGood: 'Nothing due in the next month.',

      avgEconomy: 'Average economy', lastTank: 'Last tank', fromTanks: { one: 'from {n} full tank', other: 'from {n} full tanks' },
      needTwoFull: 'Needs two full tanks',
      moreFuel: '{pct} more fuel than usual', lessFuel: '{pct} less fuel than usual', aboutAverage: 'About your average',
      costPerDist: 'Cost per {unit}', thisYearAll: 'This year, everything included',
      spentMonth: 'This month', fuelShare: '{pct} on fuel',
      fuelEconomy: 'Fuel economy', average: 'Average', economyChart: 'Fuel economy for each full tank',
      economyHow: 'Fill to the brim twice and tick Filled to full. Your real economy shows here from then on.',
      bestWorst: 'Best {best}, worst {worst}',
      recent: 'Recent', seeLog: 'See the log', nothingLogged: 'Nothing logged yet. Start with your next fill-up.',

      show: 'Show', filter_all: 'All', filter_fuel: 'Fuel', filter_costs: 'Expenses', filter_readings: 'Odometer',
      logEmpty: 'Nothing here yet.', exportCsv: 'Export CSV', csvSaved: 'CSV saved',

      spent: 'Spent', distance: 'Distance', fillsN: { one: '{n} fill-up', other: '{n} fill-ups' },
      fuelOnly: 'fuel alone {v}', byMonth: 'By month', otherCosts: 'Other', byCategory: 'By category',
      noSpend: 'Nothing spent this year.', fuelPrice: 'Fuel price', avgPrice: 'Average paid: {price}',
      priceHow: 'Log fill-ups with a price to follow it here.',

      tripTitle: 'Trip cost', tripLead: 'What a drive will cost in fuel, from your own economy and the last price you paid.',
      roundTrip: 'Round trip', economy: 'Economy', yourAverage: 'Your average: {econ}', lastPaid: 'Last paid: {price}', people: 'People sharing',
      tripCost: 'Fuel cost', tripEmpty: 'Enter a distance and an economy figure.',
      perPerson: { one: '{amount} each', other: '{amount} each for {n} people' },
      fuelNeeded: 'Fuel needed', tanks: 'Tankfuls',

      units: 'Units', currency: 'Currency',
      unit_km: 'km', unit_mi: 'mi', unit_L: 'L', unit_galUS: 'gal', unit_galUK: 'gal',
      unitName_km: 'Kilometres', unitName_mi: 'Miles', unitName_L: 'Litres', unitName_galUS: 'US gallons', unitName_galUK: 'UK gallons',
      econ_l100: 'L/100 km', econ_kml: 'km/L', econ_mpgUS: 'mpg', econ_mpgUK: 'mpg',
      econName_l100: 'Litres per 100 km', econName_kml: 'Kilometres per litre', econName_mpgUS: 'Miles per US gallon', econName_mpgUK: 'Miles per UK gallon',
      theme: 'Appearance', theme_system: 'Same as device', theme_light: 'Light', theme_dark: 'Dark',
      backup: 'Backup', backupHint: 'Save everything to a file, or restore it on another device.',
      exportData: 'Save a backup', importData: 'Restore a backup',
      replaceConfirm: 'Replace everything here with this backup?',
      restoredN: { one: 'Restored {n} car', other: 'Restored {n} cars' },
      importFailed: 'That file isn’t a Garagely backup.',
      eraseAll: 'Erase everything', eraseConfirm: 'Erase all cars, fill-ups, expenses and reminders from this device? This can’t be undone.', erased: 'Everything erased',
      privacy: 'Your data stays on this device. Nothing is sent anywhere.',
      keys: 'Keys: F fill-up, E expense, O odometer, Esc closes.',
      storageFull: 'Couldn’t save: the browser’s storage is full.'
    },

    fr: {
      pageTitle: 'Garagely : carburant, dépenses et entretien',
      tagline: 'Votre voiture, ses frais et son entretien',
      skipLink: 'Aller au contenu', sections: 'Rubriques', chooseCar: 'Choisir une voiture',
      language: 'Langue', toggleTheme: 'Passer en clair ou en sombre', settings: 'Réglages',
      close: 'Fermer', cancel: 'Annuler', undo: 'Annuler', undone: 'Annulé', save: 'Enregistrer', saved: 'Enregistré', delete: 'Supprimer', deleted: 'Supprimé', edit: 'Modifier', done: 'Fait',
      overview: 'Accueil', log: 'Journal', reminders: 'Entretien', stats: 'Bilan', trip: 'Trajet', add: 'Ajouter',
      optional: 'Facultatif', or: ' ou ', myCar: 'Ma voiture',

      emptyTitle: 'Sachez ce que coûte vraiment votre voiture',
      emptyHint: 'Notez vos pleins et vos factures au fil de l’eau. Garagely calcule votre vraie consommation et le coût au kilomètre, et vous prévient avant la vidange, l’assurance ou le contrôle technique.',
      addFirstCar: 'Ajouter votre voiture', trySample: 'Essayer avec une voiture d’exemple',
      sampleLoaded: 'Voiture d’exemple ajoutée avec un an d’historique. Supprimez-la quand vous voulez dans les Réglages.',
      pitchFuel: 'Votre vraie consommation, calculée plein à plein',
      pitchService: 'Rappels d’entretien au kilométrage ou à la date, au premier atteint',
      pitchCost: 'Les frais par mois, par catégorie et au kilomètre',

      addCar: 'Ajouter une voiture', editCar: 'Modifier la voiture', deleteCar: 'Supprimer la voiture', cars: 'Voitures',
      carName: 'Nom', carNamePh: 'ex. Voiture familiale', make: 'Marque', model: 'Modèle', year: 'Année', plate: 'Immatriculation',
      fuelType: 'Carburant', fuel_petrol: 'Essence', fuel_diesel: 'Diesel', fuel_lpg: 'GPL',
      tankSize: 'Réservoir', startOdo: 'Compteur actuel', startOdoHint: 'Le kilométrage affiché aujourd’hui.',
      colour: 'Couleur', colour_red: 'Rouge', colour_blue: 'Bleu', colour_green: 'Vert', colour_amber: 'Ambre', colour_graphite: 'Graphite', colour_white: 'Blanc',
      nameNeeded: 'Donnez un nom à la voiture, ou sa marque ou son modèle.',
      carAdded: '{name} ajoutée', carDeleted: '{name} supprimée',
      deleteCarConfirm: 'Supprimer {name} et tout ce qui a été noté pour elle ?',

      odometer: 'Compteur', asOf: 'au {date}', perDay: 'environ {d} par jour',
      updateOdo: 'Mettre à jour le compteur', updateOdoHint: 'Garde les rappels et le kilométrage annuel justes',
      editReading: 'Modifier le relevé', saveReading: 'Enregistrer le relevé', odoReading: 'Relevé du compteur',
      lastReading: 'Dernier relevé : {odo} le {date}',
      readingWhy: 'Un relevé de temps en temps, même sans faire le plein, garde les rappels kilométriques à l’heure.',
      odoSaved: 'Compteur réglé sur {odo}',
      odoNeeded: 'Indiquez le kilométrage.',
      odoLow: 'C’est moins que {odo} le {date}. Vérifiez le relevé.',
      odoHigh: 'C’est plus que {odo} noté plus tard, le {date}. Vérifiez le relevé.',

      fuel: 'Carburant', addFill: 'Ajouter un plein', editFill: 'Modifier le plein', addFillHint: 'Litres, prix et compteur',
      date: 'Date', volume: 'Volume', pricePer: 'Prix par {unit}', total: 'Total',
      fullTank: 'Plein complet', fullTankHint: 'Remplissez jusqu’au déclic et cochez ceci pour une consommation exacte.',
      missedFill: 'J’ai oublié de noter un plein avant celui-ci', missedFillHint: 'Ce tronçon est écarté au lieu de donner un chiffre faux.',
      station: 'Station', note: 'Note', partial: 'partiel',
      tankShare: 'Environ {n} % du réservoir',
      volumeNeeded: 'Indiquez la quantité, ou le total et le prix.',
      dateNeeded: 'Choisissez une date.',
      thisTank: 'Enregistré. Ce plein : {econ}', fillSaved: 'Enregistré. Au prochain plein, vous verrez votre consommation.',
      partialSaved: 'Enregistré. Il compte dans votre prochain plein complet.',

      addCost: 'Ajouter une dépense', editCost: 'Modifier la dépense', addCostHint: 'Entretien, assurance, parking et plus',
      category: 'Catégorie', amount: 'Montant', what: 'De quoi s’agit-il', whatPh: 'ex. Vidange et filtre',
      amountNeeded: 'Indiquez le montant.', costSaved: '{amount} enregistré',
      cat_service: 'Entretien', cat_repair: 'Réparation', cat_tyres: 'Pneus', cat_insurance: 'Assurance', cat_tax: 'Vignette',
      cat_inspection: 'Contrôle technique', cat_parking: 'Stationnement', cat_toll: 'Péage', cat_wash: 'Lavage', cat_fine: 'Amendes', cat_other: 'Autre',

      reminder: 'Rappel', addReminder: 'Ajouter un rappel', editReminder: 'Modifier le rappel', addReminderHint: 'Vidange, assurance, contrôle technique…',
      remindersLead: 'Chaque opération est due après un kilométrage ou une durée, au premier atteint. La date est estimée d’après vos trajets.',
      job: 'Opération', jobName: 'Nom', jobNamePh: 'ex. Bougies', jobNameNeeded: 'Donnez un nom à l’opération.',
      job_oil: 'Vidange', job_airFilter: 'Filtre à air', job_cabinFilter: 'Filtre d’habitacle', job_brakes: 'Plaquettes de frein',
      job_tyreRotation: 'Permutation des pneus', job_timingBelt: 'Courroie de distribution', job_coolant: 'Liquide de refroidissement', job_battery: 'Batterie',
      job_insurance: 'Renouvellement de l’assurance', job_inspectionDue: 'Contrôle technique', job_roadTax: 'Vignette', job_custom: 'Autre chose',
      every: 'Tous les', months: 'Mois', everyHint: 'Remplissez l’un ou les deux.',
      intervalNeeded: 'Indiquez une distance, un nombre de mois, ou les deux.',
      lastDone: 'Dernière fois', lastDoneHint: 'Laissez vide si vous ne savez pas. Marquez-le fait la prochaine fois et le compte démarre.',
      everyX: 'Tous les {x}', monthsN: { one: '{n} mois', other: '{n} mois' },
      lastDoneOn: 'fait le {date}',
      status_overdue: 'En retard', status_soon: 'Bientôt', status_ok: 'À jour', status_unset: 'Pas commencé',
      attentionN: { one: '{n} rappel à surveiller', other: '{n} rappels à surveiller' },
      dueUnset: 'Marquez-le fait une fois pour lancer le décompte.',
      kmLeft: 'dans {d}', kmOver: 'dépassé de {d}',
      dateLeft: { one: 'avant le {date}, dans {n} jour', other: 'avant le {date}, dans {n} jours' },
      dateOver: { one: 'prévu le {date}, il y a {n} jour', other: 'prévu le {date}, il y a {n} jours' },
      dueToday: 'à faire aujourd’hui', aroundDate: 'vers le {date}',
      likelyDue: 'À votre rythme habituel, c’est sans doute déjà dû.',
      used: 'Avancement', markDone: 'Marquer fait', doneTitle: 'Fait : {job}',
      costOptional: 'Coût ({currency})', costOptionalHint: 'Facultatif. Ajouté à vos dépenses.',
      doneSaved: '{job} : fait. {next}',
      nextBoth: 'Prochaine fois à {odo} ou le {date}.', nextAt: 'Prochaine fois à {odo}.', nextOn: 'Prochaine fois le {date}.',
      reminderAdded: '{job} ajouté', noReminders: 'Aucun rappel pour l’instant.',
      quickAdd: 'Commencez par l’un de ceux-ci :',
      comingUp: 'À venir', allReminders: 'Tous les rappels', allGood: 'Rien à prévoir dans le mois qui vient.',

      avgEconomy: 'Consommation moyenne', lastTank: 'Dernier plein', fromTanks: { one: 'sur {n} plein complet', other: 'sur {n} pleins complets' },
      needTwoFull: 'Il faut deux pleins complets',
      moreFuel: '{pct} de plus que d’habitude', lessFuel: '{pct} de moins que d’habitude', aboutAverage: 'Dans votre moyenne',
      costPerDist: 'Coût par {unit}', thisYearAll: 'Cette année, tout compris',
      spentMonth: 'Ce mois-ci', fuelShare: '{pct} en carburant',
      fuelEconomy: 'Consommation', average: 'Moyenne', economyChart: 'Consommation à chaque plein complet',
      economyHow: 'Faites deux fois le plein à ras bord en cochant Plein complet. Votre vraie consommation s’affichera ici ensuite.',
      bestWorst: 'Meilleure {best}, pire {worst}',
      recent: 'Récemment', seeLog: 'Voir le journal', nothingLogged: 'Rien de noté pour l’instant. Commencez par votre prochain plein.',

      show: 'Afficher', filter_all: 'Tout', filter_fuel: 'Carburant', filter_costs: 'Dépenses', filter_readings: 'Compteur',
      logEmpty: 'Rien ici pour l’instant.', exportCsv: 'Exporter en CSV', csvSaved: 'CSV enregistré',

      spent: 'Dépensé', distance: 'Distance', fillsN: { one: '{n} plein', other: '{n} pleins' },
      fuelOnly: 'carburant seul {v}', byMonth: 'Par mois', otherCosts: 'Autres', byCategory: 'Par catégorie',
      noSpend: 'Aucune dépense cette année.', fuelPrice: 'Prix du carburant', avgPrice: 'Prix moyen payé : {price}',
      priceHow: 'Notez vos pleins avec le prix pour le suivre ici.',

      tripTitle: 'Coût d’un trajet', tripLead: 'Ce que coûtera un trajet en carburant, d’après votre consommation et le dernier prix payé.',
      roundTrip: 'Aller-retour', economy: 'Consommation', yourAverage: 'Votre moyenne : {econ}', lastPaid: 'Dernier prix : {price}', people: 'Personnes qui partagent',
      tripCost: 'Coût en carburant', tripEmpty: 'Indiquez une distance et une consommation.',
      perPerson: { one: '{amount} par personne', other: '{amount} chacun pour {n} personnes' },
      fuelNeeded: 'Carburant nécessaire', tanks: 'Pleins de réservoir',

      units: 'Unités', currency: 'Devise',
      unit_km: 'km', unit_mi: 'mi', unit_L: 'L', unit_galUS: 'gal', unit_galUK: 'gal',
      unitName_km: 'Kilomètres', unitName_mi: 'Miles', unitName_L: 'Litres', unitName_galUS: 'Gallons US', unitName_galUK: 'Gallons britanniques',
      econ_l100: 'L/100 km', econ_kml: 'km/L', econ_mpgUS: 'mpg', econ_mpgUK: 'mpg',
      econName_l100: 'Litres aux 100 km', econName_kml: 'Kilomètres par litre', econName_mpgUS: 'Miles par gallon US', econName_mpgUK: 'Miles par gallon britannique',
      theme: 'Apparence', theme_system: 'Comme l’appareil', theme_light: 'Clair', theme_dark: 'Sombre',
      backup: 'Sauvegarde', backupHint: 'Enregistrez tout dans un fichier, ou restaurez-le sur un autre appareil.',
      exportData: 'Enregistrer une sauvegarde', importData: 'Restaurer une sauvegarde',
      replaceConfirm: 'Remplacer tout ce qui est ici par cette sauvegarde ?',
      restoredN: { one: '{n} voiture restaurée', other: '{n} voitures restaurées' },
      importFailed: 'Ce fichier n’est pas une sauvegarde Garagely.',
      eraseAll: 'Tout effacer', eraseConfirm: 'Effacer voitures, pleins, dépenses et rappels de cet appareil ? C’est définitif.', erased: 'Tout est effacé',
      privacy: 'Vos données restent sur cet appareil. Rien n’est envoyé.',
      keys: 'Raccourcis : F plein, E dépense, O compteur, Échap ferme.',
      storageFull: 'Enregistrement impossible : le stockage du navigateur est plein.'
    },

    ar: {
      pageTitle: 'Garagely: الوقود والمصاريف والصيانة',
      tagline: 'سيارتك ومصاريفها وصيانتها',
      skipLink: 'انتقل إلى المحتوى', sections: 'الأقسام', chooseCar: 'اختر سيارة',
      language: 'اللغة', toggleTheme: 'التبديل بين الفاتح والداكن', settings: 'الإعدادات',
      close: 'إغلاق', cancel: 'إلغاء', undo: 'تراجع', undone: 'تم التراجع', save: 'حفظ', saved: 'تم الحفظ', delete: 'حذف', deleted: 'تم الحذف', edit: 'تعديل', done: 'تم',
      overview: 'الرئيسية', log: 'السجل', reminders: 'الصيانة', stats: 'الإحصاءات', trip: 'رحلة', add: 'إضافة',
      optional: 'اختياري', or: ' أو ', myCar: 'سيارتي',

      emptyTitle: 'اعرف كم تكلّفك سيارتك فعلًا',
      emptyHint: 'سجّل تعبئات الوقود والفواتير أولًا بأول. يحسب Garagely استهلاكك الحقيقي وتكلفة الكيلومتر، وينبّهك قبل موعد تغيير الزيت أو التأمين أو المراقبة التقنية.',
      addFirstCar: 'أضف سيارتك', trySample: 'جرّب بسيارة نموذجية',
      sampleLoaded: 'أُضيفت سيارة نموذجية بسجل سنة كاملة. احذفها متى شئت من الإعدادات.',
      pitchFuel: 'استهلاك حقيقي يُحسب من خزان ممتلئ إلى خزان ممتلئ',
      pitchService: 'تذكير بالصيانة حسب المسافة أو التاريخ، أيهما أقرب',
      pitchCost: 'المصاريف حسب الشهر والفئة، وتكلفة الكيلومتر',

      addCar: 'إضافة سيارة', editCar: 'تعديل السيارة', deleteCar: 'حذف السيارة', cars: 'السيارات',
      carName: 'الاسم', carNamePh: 'مثلًا: سيارة العائلة', make: 'العلامة', model: 'الطراز', year: 'السنة', plate: 'رقم اللوحة',
      fuelType: 'الوقود', fuel_petrol: 'بنزين', fuel_diesel: 'مازوت', fuel_lpg: 'غاز (سيرغاز)',
      tankSize: 'سعة الخزان', startOdo: 'العدّاد الآن', startOdoHint: 'القراءة الظاهرة على لوحة القيادة اليوم.',
      colour: 'اللون', colour_red: 'أحمر', colour_blue: 'أزرق', colour_green: 'أخضر', colour_amber: 'كهرماني', colour_graphite: 'رمادي داكن', colour_white: 'أبيض',
      nameNeeded: 'أعطِ السيارة اسمًا، أو علامتها أو طرازها.',
      carAdded: 'أُضيفت {name}', carDeleted: 'حُذفت {name}',
      deleteCarConfirm: 'حذف {name} وكل ما سُجّل لها؟',

      odometer: 'العدّاد', asOf: 'بتاريخ {date}', perDay: 'نحو {d} يوميًا',
      updateOdo: 'تحديث العدّاد', updateOdoHint: 'يُبقي التذكيرات والمسافة السنوية دقيقة',
      editReading: 'تعديل القراءة', saveReading: 'حفظ القراءة', odoReading: 'قراءة العدّاد',
      lastReading: 'آخر قراءة: {odo} في {date}',
      readingWhy: 'قراءة بين حين وآخر، حتى دون تعبئة، تُبقي تذكيرات المسافة في وقتها.',
      odoSaved: 'ضُبط العدّاد على {odo}',
      odoNeeded: 'أدخل قراءة العدّاد.',
      odoLow: 'هذه أقل من {odo} في {date}. تحقّق من القراءة.',
      odoHigh: 'هذه أكبر من {odo} المسجّلة لاحقًا في {date}. تحقّق من القراءة.',

      fuel: 'الوقود', addFill: 'إضافة تعبئة', editFill: 'تعديل التعبئة', addFillHint: 'اللترات والسعر والعدّاد',
      date: 'التاريخ', volume: 'الكمية', pricePer: 'السعر لكل {unit}', total: 'المجموع',
      fullTank: 'ملأت الخزان', fullTankHint: 'املأ الخزان حتى آخره وحدّد هذا لتحصل على استهلاك دقيق.',
      missedFill: 'نسيت تسجيل تعبئة قبل هذه', missedFillHint: 'تُستبعد تلك المسافة بدل أن تُظهر رقمًا خاطئًا.',
      station: 'المحطة', note: 'ملاحظة', partial: 'جزئية',
      tankShare: 'نحو {n}% من الخزان',
      volumeNeeded: 'أدخل الكمية، أو المجموع والسعر.',
      dateNeeded: 'اختر تاريخًا.',
      thisTank: 'تم الحفظ. هذا الخزان: {econ}', fillSaved: 'تم الحفظ. عبّئ مرة أخرى لترى استهلاكك.',
      partialSaved: 'تم الحفظ. تُحسب مع تعبئتك الكاملة القادمة.',

      addCost: 'إضافة مصروف', editCost: 'تعديل المصروف', addCostHint: 'صيانة، تأمين، موقف وغيرها',
      category: 'الفئة', amount: 'المبلغ', what: 'ما هو', whatPh: 'مثلًا: زيت وفلتر',
      amountNeeded: 'أدخل المبلغ.', costSaved: 'حُفظ {amount}',
      cat_service: 'صيانة', cat_repair: 'إصلاح', cat_tyres: 'إطارات', cat_insurance: 'تأمين', cat_tax: 'القسيمة',
      cat_inspection: 'المراقبة التقنية', cat_parking: 'موقف', cat_toll: 'رسوم الطريق', cat_wash: 'غسيل', cat_fine: 'مخالفات', cat_other: 'أخرى',

      reminder: 'تذكير', addReminder: 'إضافة تذكير', editReminder: 'تعديل التذكير', addReminderHint: 'الزيت، التأمين، المراقبة التقنية وما شابه',
      remindersLead: 'كل عملية مستحقة بعد مسافة أو مدة، أيهما أقرب. يُقدَّر التاريخ من معدّل قيادتك.',
      job: 'العملية', jobName: 'الاسم', jobNamePh: 'مثلًا: شمعات الإشعال', jobNameNeeded: 'أعطِ العملية اسمًا.',
      job_oil: 'تغيير الزيت', job_airFilter: 'فلتر الهواء', job_cabinFilter: 'فلتر المقصورة', job_brakes: 'فرامل (بطانات)',
      job_tyreRotation: 'تدوير الإطارات', job_timingBelt: 'سير التوقيت', job_coolant: 'سائل التبريد', job_battery: 'البطارية',
      job_insurance: 'تجديد التأمين', job_inspectionDue: 'المراقبة التقنية', job_roadTax: 'القسيمة', job_custom: 'شيء آخر',
      every: 'كل', months: 'أشهر', everyHint: 'املأ أحدهما أو كليهما.',
      intervalNeeded: 'أدخل مسافة أو عدد أشهر أو كليهما.',
      lastDone: 'آخر مرة', lastDoneHint: 'اتركه فارغًا إن لم تكن تعرف. حدّده منجزًا في المرة القادمة ويبدأ العدّ.',
      everyX: 'كل {x}', monthsN: { zero: '{n} شهر', one: 'شهر', two: 'شهرين', few: '{n} أشهر', many: '{n} شهرًا', other: '{n} شهر' },
      lastDoneOn: 'آخر مرة {date}',
      status_overdue: 'متأخر', status_soon: 'قريبًا', status_ok: 'في الموعد', status_unset: 'لم يبدأ',
      attentionN: { zero: 'لا تذكير يحتاج انتباهك', one: 'تذكير واحد يحتاج انتباهك', two: 'تذكيران يحتاجان انتباهك', few: '{n} تذكيرات تحتاج انتباهك', many: '{n} تذكيرًا يحتاج انتباهك', other: '{n} تذكير يحتاج انتباهك' },
      dueUnset: 'حدّده منجزًا مرة واحدة ليبدأ العدّ.',
      kmLeft: 'بعد {d}', kmOver: 'تجاوز بـ {d}',
      dateLeft: { zero: 'قبل {date}', one: 'قبل {date}، غدًا', two: 'قبل {date}، بعد يومين', few: 'قبل {date}، بعد {n} أيام', many: 'قبل {date}، بعد {n} يومًا', other: 'قبل {date}، بعد {n} يوم' },
      dateOver: { zero: 'كان مستحقًا في {date}', one: 'كان مستحقًا في {date}، منذ يوم', two: 'كان مستحقًا في {date}، منذ يومين', few: 'كان مستحقًا في {date}، منذ {n} أيام', many: 'كان مستحقًا في {date}، منذ {n} يومًا', other: 'كان مستحقًا في {date}، منذ {n} يوم' },
      dueToday: 'مستحق اليوم', aroundDate: 'نحو {date}',
      likelyDue: 'بمعدّل قيادتك المعتاد، الأرجح أنه حان موعده.',
      used: 'المستهلك', markDone: 'تحديد كمنجز', doneTitle: 'أُنجز: {job}',
      costOptional: 'التكلفة ({currency})', costOptionalHint: 'اختياري. يُضاف إلى مصاريفك.',
      doneSaved: 'أُنجز {job}. {next}',
      nextBoth: 'المرة القادمة عند {odo} أو في {date}.', nextAt: 'المرة القادمة عند {odo}.', nextOn: 'المرة القادمة في {date}.',
      reminderAdded: 'أُضيف {job}', noReminders: 'لا تذكيرات بعد.',
      quickAdd: 'ابدأ بواحد من هذه:',
      comingUp: 'القادم', allReminders: 'كل التذكيرات', allGood: 'لا شيء مستحق في الشهر القادم.',

      avgEconomy: 'متوسط الاستهلاك', lastTank: 'آخر خزان',
      fromTanks: { zero: 'من {n} خزان', one: 'من خزان واحد ممتلئ', two: 'من خزانين ممتلئين', few: 'من {n} خزانات ممتلئة', many: 'من {n} خزانًا ممتلئًا', other: 'من {n} خزان ممتلئ' },
      needTwoFull: 'يلزم خزانان ممتلئان',
      moreFuel: 'وقود أكثر من المعتاد بـ {pct}', lessFuel: 'وقود أقل من المعتاد بـ {pct}', aboutAverage: 'في حدود متوسطك',
      costPerDist: 'التكلفة لكل {unit}', thisYearAll: 'هذه السنة، كل شيء محسوب',
      spentMonth: 'هذا الشهر', fuelShare: '{pct} للوقود',
      fuelEconomy: 'استهلاك الوقود', average: 'المتوسط', economyChart: 'الاستهلاك لكل خزان ممتلئ',
      economyHow: 'املأ الخزان حتى آخره مرتين وحدّد «ملأت الخزان». سيظهر استهلاكك الحقيقي هنا بعدها.',
      bestWorst: 'الأفضل {best}، الأسوأ {worst}',
      recent: 'الأحدث', seeLog: 'عرض السجل', nothingLogged: 'لا شيء مسجّل بعد. ابدأ بتعبئتك القادمة.',

      show: 'عرض', filter_all: 'الكل', filter_fuel: 'الوقود', filter_costs: 'المصاريف', filter_readings: 'العدّاد',
      logEmpty: 'لا شيء هنا بعد.', exportCsv: 'تصدير CSV', csvSaved: 'حُفظ ملف CSV',

      spent: 'المصروف', distance: 'المسافة',
      fillsN: { zero: '{n} تعبئة', one: 'تعبئة واحدة', two: 'تعبئتان', few: '{n} تعبئات', many: '{n} تعبئة', other: '{n} تعبئة' },
      fuelOnly: 'الوقود وحده {v}', byMonth: 'حسب الشهر', otherCosts: 'أخرى', byCategory: 'حسب الفئة',
      noSpend: 'لا مصاريف هذه السنة.', fuelPrice: 'سعر الوقود', avgPrice: 'متوسط ما دفعت: {price}',
      priceHow: 'سجّل تعبئاتك مع السعر لتتابعه هنا.',

      tripTitle: 'تكلفة رحلة', tripLead: 'كم ستكلّفك رحلة من الوقود، حسب استهلاكك وآخر سعر دفعته.',
      roundTrip: 'ذهاب وإياب', economy: 'الاستهلاك', yourAverage: 'متوسطك: {econ}', lastPaid: 'آخر سعر: {price}', people: 'عدد المشاركين',
      tripCost: 'تكلفة الوقود', tripEmpty: 'أدخل المسافة والاستهلاك.',
      perPerson: { zero: '{amount} للشخص', one: '{amount} للشخص', two: '{amount} لكل واحد من الاثنين', few: '{amount} لكل واحد من {n} أشخاص', many: '{amount} لكل واحد من {n} شخصًا', other: '{amount} لكل واحد من {n} شخص' },
      fuelNeeded: 'الوقود اللازم', tanks: 'خزانات ممتلئة',

      units: 'الوحدات', currency: 'العملة',
      unit_km: 'كم', unit_mi: 'ميل', unit_L: 'ل', unit_galUS: 'غالون', unit_galUK: 'غالون',
      unitName_km: 'كيلومترات', unitName_mi: 'أميال', unitName_L: 'لترات', unitName_galUS: 'غالون أمريكي', unitName_galUK: 'غالون بريطاني',
      econ_l100: 'ل/100 كم', econ_kml: 'كم/ل', econ_mpgUS: 'ميل/غالون', econ_mpgUK: 'ميل/غالون',
      econName_l100: 'لتر لكل 100 كم', econName_kml: 'كيلومتر لكل لتر', econName_mpgUS: 'ميل لكل غالون أمريكي', econName_mpgUK: 'ميل لكل غالون بريطاني',
      theme: 'المظهر', theme_system: 'مثل الجهاز', theme_light: 'فاتح', theme_dark: 'داكن',
      backup: 'نسخة احتياطية', backupHint: 'احفظ كل شيء في ملف، أو استعده على جهاز آخر.',
      exportData: 'حفظ نسخة احتياطية', importData: 'استعادة نسخة احتياطية',
      replaceConfirm: 'استبدال كل ما هنا بهذه النسخة الاحتياطية؟',
      restoredN: { zero: 'لم تُستعد أي سيارة', one: 'استُعيدت سيارة واحدة', two: 'استُعيدت سيارتان', few: 'استُعيدت {n} سيارات', many: 'استُعيدت {n} سيارة', other: 'استُعيدت {n} سيارة' },
      importFailed: 'هذا الملف ليس نسخة احتياطية من Garagely.',
      eraseAll: 'مسح كل شيء', eraseConfirm: 'مسح كل السيارات والتعبئات والمصاريف والتذكيرات من هذا الجهاز؟ لا يمكن التراجع عن ذلك.', erased: 'تم مسح كل شيء',
      privacy: 'بياناتك تبقى على هذا الجهاز. لا يُرسل أي شيء.',
      keys: 'المفاتيح: F تعبئة، E مصروف، O العدّاد، Esc إغلاق.',
      storageFull: 'تعذّر الحفظ: مساحة التخزين في المتصفح ممتلئة.'
    }
  };

  var rules = {};
  function plural(lang, n) {
    try {
      rules[lang] = rules[lang] || new Intl.PluralRules(LANGS[lang].locale);
      return rules[lang].select(n);
    } catch (e) { return n === 1 ? 'one' : 'other'; }
  }

  function t(lang, key, params) {
    var table = STRINGS[lang] || STRINGS.en;
    var v = table[key];
    if (v === undefined) v = STRINGS.en[key];
    if (v === undefined) return key;
    if (typeof v === 'object') {
      var n = params && typeof params.n === 'number' ? params.n : 0;
      var form = plural(STRINGS[lang] ? lang : 'en', n);
      v = v[form] || v.other;
    }
    if (params) {
      v = v.replace(/\{(\w+)\}/g, function (m, k) { return params[k] !== undefined ? String(params[k]) : m; });
    }
    return v;
  }

  return { LANGS: LANGS, STRINGS: STRINGS, t: t, plural: plural };
});
