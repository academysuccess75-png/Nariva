export const pad = (n) => String(n).padStart(2, '0');
export const GENRES = ['Tout','Romance','Drame','Vengeance','Milliardaires','Dramas africains','Mystère'];
export const DRAMAS = [
 { slug:'elle-a-epouse-un-homme-mepris', title:'Elle a épousé un homme que tout le monde méprisait', tagline:'L’empire caché derrière le silence', author:'Clara Valmont', genres:['Romance','Milliardaires','Vengeance'], status:'En cours', theme:['#1E1035','#7C3AED','#EC4899'],
  synopsis:'Elle pensait avoir épousé un homme sans avenir pour sauver sa famille. Derrière son silence se cachait un empire financier mondial.',
  episodes:[
   {n:1,title:'Le Mariage de la Honte',readTime:'6 min',content:['Les lustres en cristal de l’hôtel Grand Palais scintillaient au-dessus de la salle de réception. Pourtant, aucun regard ne brillait de bienveillance à l’égard d’Amélie.','— Regardez-la, murmura sa cousine Sarah. L’héritière déchue qui épouse un simple chauffeur.','— Si tu veux partir maintenant, je ne te retiendrai pas, dit Julien d’une voix basse.','— Non, répondit Amélie en relevant le menton. Ce soir, je suis ta femme.','Les lourdes portes s’ouvrirent. Le directeur de la Banque Souveraine s’arrêta devant Julien… et s’inclina.','— Monsieur le Président. Le groupe Moreau vient d’être racheté intégralement.']},
   {n:2,title:'Le Contrat de Minuit',readTime:'7 min',content:['Le silence dans la limousine était si dense qu’Amélie entendait battre son propre cœur.','— Qui es-tu vraiment, Julien ?','— Un homme qui avait besoin d’une épouse pour hériter d’un empire. Et toi, tu avais besoin de cent millions avant demain midi.']}]},
 { slug:'la-femme-que-le-milliardaire-a-rejetee', title:'La femme que le milliardaire a rejetée', tagline:'Cinq ans plus tard, l’empire change de mains', author:'Sébastien K. Mensah', genres:['Romance','Vengeance','Milliardaires'], status:'En cours', theme:['#27091D','#DB2777','#7C3AED'],
  synopsis:'Il l’a humiliée et abandonnée. Cinq ans plus tard, elle revient, et possède ce qu’il a toujours convoité.',
  episodes:[{n:1,title:'La Promesse Brisée',readTime:'6 min',content:['Elena regarda l’homme qui se tenait devant elle.','Cinq années.','Et maintenant, il était là. À genoux.','— Tu as cinq ans de retard.']}]},
 { slug:'le-secret-de-la-famille-agossou', title:'Le secret de la famille Agossou', tagline:'À Cotonou, chaque héritage a un prix', author:'Amina Houngbédji', genres:['Dramas africains','Mystère','Drame'], status:'En cours', theme:['#241109','#EA580C','#EC4899'],
  synopsis:'À la mort du patriarche, une dynastie se déchire autour d’un testament introuvable. Nadia reçoit une clé ancienne.',
  episodes:[{n:1,title:'La Clé du Patriarche',readTime:'7 min',content:['L’air chaud de la nuit atlantique soufflait sur la résidence Agossou, à Cotonou.','— La holding est gelée jusqu’à ce que Mademoiselle Nadia Dossou présente la seconde clé du coffre.']}]},
];
export const getDrama = (slug) => DRAMAS.find((d) => d.slug === slug);
