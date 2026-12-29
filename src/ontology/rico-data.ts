// ARQUIVO GERADO AUTOMATICAMENTE por scripts/gerar_ontologia.py — não editar.
// Fonte: RiC-O 1.1 (ICA/EGAD), listas CSV de componentes. Licença CC-BY 4.0.
import type { RawClass, RawDatatypeProperty, RawObjectProperty } from './types';

export const RICO_VERSION = '1.1';

export const RICO_CLASSES: RawClass[] = [
{
"n": "AccumulationRelation",
"en": "Accumulation Relation",
"fr": "Relation d’accumulation",
"es": "Relación de acumulación",
"c": "Connects at least one Record Resource or Instantiation to at least one Agent, when the Record Resource or Instantiation is or was accumulated by the Agent, be it intentionally (collecting it) or not (receiving it in the course of its activities). The Record Resource(s) or Instantiation(s) is the source of the Relation, and the Agent(s) is the target.",
"cm": "Class implementation of RiC-R028 and RiC-R028i relations",
"sup": [
"OrganicProvenanceRelation"
]
},
{
"n": "Activity",
"en": "Activity",
"fr": "Activité",
"es": "Actividad",
"c": "The doing of something for some human purpose.",
"cm": "Corresponds to RiC-E15 (Activity entity)",
"sup": [
"Event"
]
},
{
"n": "ActivityDocumentationRelation",
"en": "Activity Documentation Relation",
"fr": "Relation entre activités et ressources archivistiques",
"es": "Relación de procedencia funcional",
"c": "Connects at least one Record Resource or Instantiation to at least one Activity, when the Record Resource or Instantiation results from the Activity. The Record Resource(s) or Instantiation(s) is the source of the Relation, and the Activity(-ies) is the target.",
"cm": "Class implementation of RiC-R033 and RiC-R033 relations",
"sup": [
"EventRelation",
"OrganicOrFunctionalProvenanceRelation"
]
},
{
"n": "ActivityType",
"en": "Activity Type",
"fr": "Type d’activité",
"es": "Tipo de actividad",
"c": "Categorization of an Activity.",
"cm": "Corresponds to RiC-A02 (Activity Type attribute)",
"sup": [
"Type"
]
},
{
"n": "Agent",
"en": "Agent",
"fr": "Agent",
"es": "Agente",
"c": "A Person, or Group, or an entity created by a Person or Group (Mechanism), or a Position, that acts in the world.",
"cm": "Corresponds to RiC-E07 (Agent entity)",
"sup": [
"Thing"
]
},
{
"n": "AgentControlRelation",
"en": "Agent Control Relation",
"fr": "Relation de contrôle entre agents",
"es": "Relación de control entre agentes",
"c": "Connects at least one Agent, to at least another Agent, when the first one(s) control(s) or controlled in a way the activities of the second one(s). The Relation is oriented from the controlling agent to the controlled one: the controlling Agent(s) is the source of the Relation, and the controlled Agent(s) is the target.",
"cm": "Class implementation of RiC-R041 and RiC-R041i relations",
"sup": [
"AgentHierarchicalRelation",
"AuthorityRelation"
]
},
{
"n": "AgentHierarchicalRelation",
"en": "Agent Hierarchical Relation",
"fr": "Relation hiérarchique entre agents",
"es": "Relación jerárquica entre agentes",
"c": "Connects at least one Agent to at least another Agent, when the first one is or was hierarchically superior to the second one. The Relation is oriented towards the 'bottom' of the hierarchical tree: the superior Agent(s) is the source of the Relation, and the inferior Agent(s) is the target.",
"cm": "Class implementation of RiC-R045 and RiC-R045i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "AgentName",
"en": "Agent Name",
"fr": "Nom d’agent",
"es": "Nombre de Agente",
"c": "A label, title or term designating an Agent in order to make it distinguishable from other similar entities.",
"cm": "Class implementation of a specialization of RiC-A28 (Name attribute)",
"sup": [
"Name"
]
},
{
"n": "AgentTemporalRelation",
"en": "Agent Temporal Relation",
"fr": "Relation temporelle entre agents",
"es": "Relación temporal entre agentes",
"c": "Connects at least one Agent to at least another Agent that succeeds it chronologically for, for instance, fullfilling some functions or performing some activities. The Relation is oriented chronologically, from the predecessor to the successor: the predecessor Agent(s) is the source of the Relation, and the successor Agent(s) is the target.",
"cm": "Class implementation of RiC-R016 and RiC-016i relations",
"sup": [
"AgentToAgentRelation",
"TemporalRelation"
]
},
{
"n": "AgentToAgentRelation",
"en": "Agent Relation",
"fr": "Relation entre agents",
"es": "Relación entre agentes",
"c": "Connects at least two Agents. This Relation is a generic, not oriented one.",
"cm": "Class implementation of RiC-R044 and RiC-044i relations",
"sup": [
"Relation"
]
},
{
"n": "Appellation",
"en": "Appellation",
"fr": "Appellation",
"es": "Denominación",
"c": "A concept of any kind that is used for designating an Entity and referring to it.",
"cm": "",
"sup": [
"Concept"
]
},
{
"n": "AppellationRelation",
"en": "Appellation Relation",
"fr": "Relation d’appellation",
"es": "Relación de denominación",
"c": "Connects an Appellation and at least one Thing that the Appellation designates or designated. The Appellation is the source of the Relation and the Thing(s) is the target.",
"cm": "",
"sup": [
"Relation"
]
},
{
"n": "AuthorityRelation",
"en": "Authority Relation",
"fr": "Relation d’autorité",
"es": "Relación de control por parte de agentes",
"c": "Connects at least one Agent and at least one Thing over which the Agent has or had some authority. The Agent(s) is the source of the relation, and the Thing(s) is the target.",
"cm": "Class implementation of RiC-R036 and RiC-R036i relations",
"sup": [
"Relation"
]
},
{
"n": "AuthorshipRelation",
"en": "Authorship Relation",
"fr": "Relation de responsabilité intellectuelle",
"es": "Relación de autoría",
"c": "Connects at least one Record to at least one Person, Group or Position that is or was responsible for conceiving and formulating the information contained in the Record. The Record is the source of the Relation and the Person(s), Group(s) or Position(s) is the target.",
"cm": "Class implementation of RiC-R079 and RiC-R079i relations",
"sup": [
"CreationRelation"
]
},
{
"n": "CarrierExtent",
"en": "Carrier Extent",
"fr": "Mesure d’un support",
"es": "Extensión del soporte",
"c": "Number of physical units and/or physical dimensions of the carrier of an Instantiation.",
"cm": "Class implementation of RiC-A04 (Carrier Extent) attribute",
"sup": [
"Extent"
]
},
{
"n": "CarrierType",
"en": "Carrier Type",
"fr": "Type de support",
"es": "Tipo de soporte",
"c": "Categorization of physical material on which information is represented.",
"cm": "Corresponds to RiC-A05 (Carrier Type attribute)",
"sup": [
"Type"
]
},
{
"n": "ChildRelation",
"en": "Child Relation",
"fr": "Relation de filiation",
"es": "Relación de filiación",
"c": "Connects at least one Person to at least another Person, when the first has(ave) child(s) the second one(s). The Relation is oriented from the parent to the child: the parent is the source of the relation, and the child(ren) is the target.",
"cm": "Class implementation of RiC-R018 and RiC-R018i relations",
"sup": [
"DescendanceRelation"
]
},
{
"n": "Concept",
"en": "Concept",
"fr": "Concept",
"es": "Concepto",
"c": "An idea, unit of thought, abstract cultural object or category",
"cm": "",
"sup": [
"Thing"
]
},
{
"n": "ContentType",
"en": "Content Type",
"fr": "Type de contenu",
"es": "Tipo de contenido",
"c": "The fundamental form of communication in which a Record or Record Part is expressed.",
"cm": "Corresponds to RiC-A10 (Content Type attribute)",
"sup": [
"Type"
]
},
{
"n": "Coordinates",
"en": "Coordinates",
"fr": "Coordonnées géographiques",
"es": "Coordenadas de lugar",
"c": "Longitudinal and latitudinal information about a Place.",
"cm": "Class implementation of RiC-A11 (Coordinates attribute)",
"sup": [
"Thing"
]
},
{
"n": "CorporateBody",
"en": "Corporate Body",
"fr": "Collectivité",
"es": "Institución",
"c": "An organized group of persons that act together as an Agent, and that has a recognized legal or social status.",
"cm": "Corresponds to RiC-E11 (Corporate Body entity)",
"sup": [
"Group"
]
},
{
"n": "CorporateBodyType",
"en": "Corporate Body Type",
"fr": "Type de collectivité",
"es": "Tipo de institución",
"c": "Categorization of a Corporate Body.",
"cm": "Corresponds to RiC-A12 (Corporate Body Type attribute)",
"sup": [
"Type"
]
},
{
"n": "CorrespondenceRelation",
"en": "Correspondence Relation",
"fr": "Relation épistolaire",
"es": "Relación entre personas por correspondencia",
"c": "Connects at least two Persons, when they correspond or corresponded to each other. This Relation is not oriented.",
"cm": "Class implementation of RiC-R052 and Ri052i relations",
"sup": [
"KnowingRelation"
]
},
{
"n": "CreationRelation",
"en": "Creation Relation",
"fr": "Relation de création",
"es": "Relación de creación",
"c": "Connects at least one Record Resource or Instantiation to at least one Agent, when the Agent is either responsible for all or some of the content of the Record Resource, or is a contributor to the genesis or production of the Instantiation. The Record Resource or Instantiation is the source of the Relation, and the Agent(s) is the target.",
"cm": "Class implementation of RiC-R027 and RiC-R027i relations",
"sup": [
"OrganicProvenanceRelation"
]
},
{
"n": "Date",
"en": "Date",
"fr": "Date",
"es": "Fecha",
"c": "Chronological information associated with an entity that contributes to its identification and contextualization.",
"cm": "Corresponds to RiC-E18 (Date entity)",
"sup": [
"Thing"
]
},
{
"n": "DateType",
"en": "Date Type",
"fr": "Type de date",
"es": "Tipo de fecha",
"c": "Categorization of a Date.",
"cm": "Corresponds to RiC-A42 (Date Type attribute) (new in RiC-CM 1.0).",
"sup": [
"Type"
]
},
{
"n": "DemographicGroup",
"en": "Demographic Group",
"fr": "Groupe démographique",
"es": "Grupo demográfico",
"c": "Categorization of a Person or Group based on shared characteristics.",
"cm": "Corresponds to RiC-A15 (Demographic Group attribute)",
"sup": [
"Type"
]
},
{
"n": "DerivationRelation",
"en": "Derivation Relation",
"fr": "Relation de dérivation",
"es": "Relación de derivación",
"c": "Connects an Instantiation to at least one Instantiation that is derived from it, whether it exists or has been lost or destroyed. The Relation is oriented chronologically, from the first Instantiation in time to the derived Instantiation: the first Instantiation is the source of the Relation, and the derived Instantiation(s) is the target.",
"cm": "Class implementation of RiC-R014 and RiR014i relations",
"sup": [
"InstantiationToInstantiationRelation",
"TemporalRelation"
]
},
{
"n": "DescendanceRelation",
"en": "Descendance Relation",
"fr": "Relation de descendance",
"es": "Relación de descendencia",
"c": "Connects at least one Person to at least another Person, when the first has/have descendant the second one(s). The Relation is oriented from the ascendant to the descendant: the ascendant Person(s) is the source of the Relation, and the descendant Person(s) is the target.",
"cm": "Class implementation of RiC-R017 and RiC-R017i relations",
"sup": [
"AgentTemporalRelation",
"FamilyRelation"
]
},
{
"n": "DocumentaryFormType",
"en": "Documentary Form Type",
"fr": "Type de document",
"es": "Tipo documental",
"c": "Categorization of a Record or Record Part with respect to its extrinsic and intrinsic elements that together communicate its content, administrative and documentary context, and authority.",
"cm": "Corresponds to RiC-A17 (Documentary Form Type attribute)",
"sup": [
"Type"
]
},
{
"n": "Event",
"en": "Event",
"fr": "Événement",
"es": "Evento",
"c": "Something that happens or occurs in time and space.",
"cm": "Corresponds to RiC-E14 (Event entity)",
"sup": [
"Thing"
]
},
{
"n": "EventRelation",
"en": "Event Relation",
"fr": "Relation impliquant un événement",
"es": "Relación con un evento",
"c": "Connects at least one Event to at least one Thing, when the first is associated with the existence and lifecycle of the second one. The Event(s) is the source of the Relation, and the Thing(s) is the target.",
"cm": "Class implementation of RiC-R057 and RiC-R057i relations",
"sup": [
"Relation"
]
},
{
"n": "EventType",
"en": "Event Type",
"fr": "Type d’événement",
"es": "Tipo de evento",
"c": "Categorization of an Event.",
"cm": "Corresponds to RiC-A18 (Event Type attribute)",
"sup": [
"Type"
]
},
{
"n": "Extent",
"en": "Extent",
"fr": "Mesure",
"es": "Extensión",
"c": "Countable characteristics of the content of an entity expressed as a quantity.",
"cm": "",
"sup": [
"Thing"
]
},
{
"n": "ExtentType",
"en": "Extent Type",
"fr": "Type de mesure",
"es": "Tipo de Extensión",
"c": "Categorization of the extent that is being measured.",
"cm": "",
"sup": [
"Type"
]
},
{
"n": "Family",
"en": "Family",
"fr": "Famille",
"es": "Familia",
"c": "Two or more persons related by birth, or through marriage, adoption, civil union, or other social conventions that bind them together as a socially recognized familial group.",
"cm": "Corresponds to RiC-E10 (Family entity)",
"sup": [
"Group"
]
},
{
"n": "FamilyRelation",
"en": "Family Relation",
"fr": "Relation familiale",
"es": "Relación familiar",
"c": "Connects at least two Persons, when they have some family link, i.e. belong to the same family. This Relation is a generic, not oriented one.",
"cm": "Class implementation of RiC-R047 and RiC-R047i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "FamilyType",
"en": "Family Type",
"fr": "Type de famille",
"es": "Tipo de familia",
"c": "Categorization of a Family.",
"cm": "Corresponds to RiC-A20 (Family Type attribute)",
"sup": [
"Type"
]
},
{
"n": "FunctionalEquivalenceRelation",
"en": "Functional Equivalence Relation",
"fr": "Relation d’équivalence fonctionnelle",
"es": "Relación de equivalencia funcional",
"c": "Connects at least two Instantiations which may be considered as equivalent. This Relation is not oriented.",
"cm": "Class implementation of RiC-R035 and RiC-R035i relations",
"sup": [
"InstantiationToInstantiationRelation"
]
},
{
"n": "Group",
"en": "Group",
"fr": "Groupe d’agents",
"es": "Grupo de agentes",
"c": "Two or more Agents that act together as an Agent.",
"cm": "Corresponds to RiC-E09 (Group Entity)",
"sup": [
"Agent"
]
},
{
"n": "GroupSubdivisionRelation",
"en": "Group Subdivision Relation",
"fr": "Relation de subdivision entre groupes d’agents",
"es": "Relación de subdivisión entre grupos de agentes",
"c": "Connects a Group and at least another Group, when the first one has or had the second one(s) among its subdivisions. The Relation is oriented from the Group to its subdivision(s): the parent Group is the source and the subdivision Group(s) is the target.",
"cm": "Class implementation of RiC-R005 and RiC-R005i relations",
"sup": [
"AgentHierarchicalRelation",
"WholePartRelation"
]
},
{
"n": "Identifier",
"en": "Identifier",
"fr": "Identifiant",
"es": "Identificador",
"c": "A word, number, letter, symbol, or any combination of these used to uniquely identify or reference an individual instance of an entity within a specific information domain.",
"cm": "Class implementation of RiC-A22 (Identifier attribute) (see also the identifier datatype property)",
"sup": [
"Appellation"
]
},
{
"n": "IdentifierType",
"en": "Identifier Type",
"fr": "Type d’identifiant",
"es": "Tipo de identificador",
"c": "Categorization of an Identifier.",
"cm": "",
"sup": [
"Type"
]
},
{
"n": "Instantiation",
"en": "Instantiation",
"fr": "Instanciation",
"es": "Instanciación",
"c": "The inscription of information made by an Agent on a physical carrier in any persistent, recoverable form as a means of communicating information through time and space.",
"cm": "Corresponds to RiC-E06 (Instantiation entity)",
"sup": [
"Thing"
]
},
{
"n": "InstantiationExtent",
"en": "Instantiation Extent",
"fr": "Mesure d’une instanciation",
"es": "Extensión de la instanciación",
"c": "Countable characteristics of an Instantiation expressed as a quantity.",
"cm": "Class implementation of RiC-A23 (Instantiation Extent attribute)",
"sup": [
"Extent"
]
},
{
"n": "InstantiationToInstantiationRelation",
"en": "Instantiation to Instantiation Relation",
"fr": "Relation entre instanciations",
"es": "Relación entre instanciaciones",
"c": "Connects at least two instantiations. This Relation is a generic, not oriented one.",
"cm": "",
"sup": [
"Relation"
]
},
{
"n": "IntellectualPropertyRightsRelation",
"en": "Intellectual Property Rights Relation",
"fr": "Relation de propriété intellectuelle",
"es": "Relación de propiedad intelectual",
"c": "Connects at least one Agent and one Record Resource or Instantiation on which the Agent has or had some intellectual property rights. The Agent(s) is the source of the Relation and the Record Resource(s) or Instantiation(s) is the target.",
"cm": "Class implementation of RiC-R040 and RiC-R040i relations",
"sup": [
"AuthorityRelation"
]
},
{
"n": "KnowingOfRelation",
"en": "Knowing Of Relation",
"fr": "Relation de connaissance à propos d’une personne",
"es": "Relación de conocimieto indirecto entre personas",
"c": "Connects at least one Person to at least another one, when the first one has some knowledge of the second one through time or space. The first Person is the source of the Relation, and the second one is the target.",
"cm": "Class implementation of RiC-R050 and RiC-R050i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "KnowingRelation",
"en": "Knowing Relation",
"fr": "Relation de connaissance entre personnes",
"es": "Relación de conocimiento directo entre personas",
"c": "Connects at least two Persons who directly know each other during their existence. This Relation is not oriented.",
"cm": "Class implementation of RiC-R051 and RiC—R051i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "Language",
"en": "Language",
"fr": "Langue",
"es": "Lengua",
"c": "A spoken or written human language represented in a Record Resource or used by an Agent.",
"cm": "Corresponds to RiC-A25 (Language attribute)",
"sup": [
"Concept"
]
},
{
"n": "LeadershipRelation",
"en": "Leadership Relation",
"fr": "Relation de direction",
"es": "Relación de liderazgo",
"c": "Connects at least one Person and at least one Group, when the first one(s) lead(s) or led the second one(s). The Relation is oriented from the leading Person to the Group: the leading Person(s) is the source of the Relation, and the Group(s) is the target.",
"cm": "Class implementation of RiC-R042 and RiC-R042i relations",
"sup": [
"AgentControlRelation"
]
},
{
"n": "LegalStatus",
"en": "Legal Status",
"fr": "Statut légal",
"es": "Status jurídico",
"c": "A status defined by law.",
"cm": "Corresponds to RiC-A26 (Legal Status attribute)",
"sup": [
"Type"
]
},
{
"n": "ManagementRelation",
"en": "Management Relation",
"fr": "Relation de gestion",
"es": "Relación de gestión",
"c": "Connects at least one Agent and at least one Record Resource or Instantiation that the Agent manages or managed. The Agent(s) is the source of the Relation, and the Record Resource(s) or Instantiation(s) is the target.",
"cm": "Class implementation of RiC-R038 and RiC-R038i relations",
"sup": [
"AuthorityRelation"
]
},
{
"n": "Mandate",
"en": "Mandate",
"fr": "Mandat",
"es": "Norma",
"c": "Delegation of responsibility or authority by an Agent to another Agent to perform an Activity.",
"cm": "Corresponds to RiC-E17 (Mandate entity)",
"sup": [
"Rule"
]
},
{
"n": "MandateRelation",
"en": "Mandate Relation",
"fr": "Relation impliquant un mandat",
"es": "Relación normativa",
"c": "Connects at least one Mandate and at least one Agent, when the first gives or gave the second one the authority or competencies to act. May also involve one to many Activities that the Mandate(s) assign(s) or assigned to the Agent(s). The Mandate(s) is the source of the Relation and the Agent(s) is the target.",
"cm": "Class implementation of RiC-R067 and RiC-R067i relations",
"sup": [
"RuleRelation"
]
},
{
"n": "MandateType",
"en": "Mandate Type",
"fr": "Type de mandat",
"es": "Tipo de norma",
"c": "Categorization of a Mandate.",
"cm": "Corresponds to RiC-A44 (Mandate Type attribute).",
"sup": [
"RuleType"
]
},
{
"n": "Mechanism",
"en": "Mechanism",
"fr": "Système",
"es": "Mecanismo",
"c": "A process or system created by a Person or Group that performs an Activity.",
"cm": "Corresponds to RiC-E13 (Mechanism entity)",
"sup": [
"Agent"
]
},
{
"n": "MembershipRelation",
"en": "Membership Relation",
"fr": "Relation d’appartenance",
"es": "Relación de membresía",
"c": "Connects a Group and at least one Person, when the first one has or had the second one(s) among its members. The Relation is oriented from the Group to its members: the Group(s) is the source of the Relation, and the Person(s) is the target.",
"cm": "Class implementation of RiC-R055 and RiC-R055i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "MigrationRelation",
"en": "Migration Relation",
"fr": "Relation de migration",
"es": "Relación de migración entre instanciaciones",
"c": "Connects an Instantiation and at least another Instantiation it has been migrated into. The Relation is oriented chronologically, from the first Instantiation in time (the migrated one) to the one which results from its migration: the first Instantiation in time is the source of the Relation, and the resulting Instantiation is the target.",
"cm": "Class implementation of RiC-R015 and RiC-R015i relations",
"sup": [
"DerivationRelation"
]
},
{
"n": "Name",
"en": "Name",
"fr": "Nom",
"es": "Nombre",
"c": "A label, title or term designating an entity in order to make it distinguishable from other similar entities.",
"cm": "Class implementation of RiC-A28 (Name attribute) (see also the name datatype property)",
"sup": [
"Appellation"
]
},
{
"n": "OccupationType",
"en": "Occupation Type",
"fr": "Type d’occupation",
"es": "Tipo de ocupación",
"c": "Categorization of a profession, trade, or craft pursued by a Person in fulfilment of an Activity.",
"cm": "Corresponds to RiC-A30 (Occupation Type attribute)",
"sup": [
"ActivityType",
"DemographicGroup"
]
},
{
"n": "OrganicOrFunctionalProvenanceRelation",
"en": "Organic or functional provenance Relation",
"fr": "Relation de provenance organique ou fonctionnelle",
"es": "Relación de procedencia orgánica or funcional",
"c": "Connects at least one Record Resource or Instantiation to at least one Agent or Activity, when the Agent or Activity is the provenance of the Record Resource or Instantiation (i.e. when the Agent created, accumulated or maintained the Record Resource or Instantiation, or when the Activity resulted into them). The Record Resource(s) or Instantiation(s) is the source of the Relation, and the Agent(s) or Activity(-ies) is the target.",
"cm": "",
"sup": [
"Relation"
]
},
{
"n": "OrganicProvenanceRelation",
"en": "Organic Provenance Relation",
"fr": "Relation de provenance organique",
"es": "Relación de procedencia orgánica",
"c": "Connects at least one Record Resource or an Instantiation to at least one Agent that creates or accumulates the Record Resource, receives it, or sends it. The Record Resource(s) or Instantiation(s) is the source of the Relation, and the Agent(s) is the target.",
"cm": "Class implementation of RiC-R026 and RiC-R026i relations",
"sup": [
"OrganicOrFunctionalProvenanceRelation"
]
},
{
"n": "OwnershipRelation",
"en": "Ownership Relation",
"fr": "Relation de propriété",
"es": "Relación de posesión",
"c": "Connects at least one Group, Person or Position and at least a Thing that these Agent(s) own(s) or owned. The Group(s), Person(s) or Position(s) is the source of the Relation, and the Agent(s) is the target.",
"cm": "Class implementation of RiC-R037 and RiC-R037i relations",
"sup": [
"AuthorityRelation"
]
},
{
"n": "PerformanceRelation",
"en": "Performance Relation",
"fr": "Relation entre activités et agents",
"es": "Relación de desarrollo funcional",
"c": "Connects at least one Activity to at least one Agent that performs or performed the activity. The Activity(-ies) is the source of the Relation and the Agent(s) is the target.",
"cm": "Class implementation of RiC-R060 and RiC-R060i relations",
"sup": [
"EventRelation"
]
},
{
"n": "Person",
"en": "Person",
"fr": "Personne",
"es": "Persona",
"c": "An individual human being.",
"cm": "Corresponds to RiC-E08 (Person entity)",
"sup": [
"Agent"
]
},
{
"n": "PhysicalLocation",
"en": "Physical Location",
"fr": "Localisation physique",
"es": "Localización física de lugar",
"c": "A delimitation of the physical territory of a Place.",
"cm": "Class implementation of RiC-A27 (Location attribute)",
"sup": [
"Thing"
]
},
{
"n": "Place",
"en": "Place",
"fr": "Lieu",
"es": "Lugar",
"c": "Bounded, named geographic area or region.",
"cm": "Corresponds to RiC-E22 (Place entity)",
"sup": [
"Thing"
]
},
{
"n": "PlaceName",
"en": "Place Name",
"fr": "Nom de lieu",
"es": "Nombre de lugar",
"c": "A label, title or term designating a Place in order to make it distinguishable from other similar entities.",
"cm": "Class implementation of a specialization of RiC-A28 (Name attribute)",
"sup": [
"Name"
]
},
{
"n": "PlaceRelation",
"en": "Place Relation",
"fr": "Relation impliquant un lieu",
"es": "Relación con lugar",
"c": "Connects a Place and at least one Thing when the first is associated with the existence and lifecycle of the second one. The Place is the source of the Relation and the Thing(s) is the target.",
"cm": "Class implementation of RiC-R074 and RiC-R074i relations",
"sup": [
"Relation"
]
},
{
"n": "PlaceType",
"en": "Place Type",
"fr": "Type de lieu",
"es": "Tipo de lugar",
"c": "Categorization of a Place.",
"cm": "Corresponds to RiC-A32 (Place Type attribute)",
"sup": [
"Type"
]
},
{
"n": "Position",
"en": "Position",
"fr": "Poste occupé",
"es": "Puesto",
"c": "The functional role of a Person within a Group.",
"cm": "Corresponds to RiC-E12 (Position entity)",
"sup": [
"Agent"
]
},
{
"n": "PositionHoldingRelation",
"en": "Position Holding Relation",
"fr": "Relation entre une personne et un poste",
"es": "Relación de ocupación entre una persona y un puesto",
"c": "Connects at least one Person and at least one Position that the Person(s) occupies or occupied. The Person is the source of the Relation and the Position is the target.",
"cm": "Class implementation of RiC-R054 and RiC-R054i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "PositionToGroupRelation",
"en": "Position to Group Relation",
"fr": "Relation entre un poste et un groupe",
"es": "Relación de ocupación entre un grupo y un puesto",
"c": "Connects at least one Position and a Group in which the position(s) exist(s) or existed, or that is (are) defined by that group's organizational structure. The Position(s) is the source of the Relation and the Group is the target.",
"cm": "Class implementation of RiC-R056 and RiC-R056i relations",
"sup": [
"AgentToAgentRelation"
]
},
{
"n": "ProductionTechniqueType",
"en": "Production Technique Type",
"fr": "Type de technique de production",
"es": "Tipo de técnica de producción",
"c": "The method used in the representation of information on an instantiation.",
"cm": "Class implementation of RiC-A33 (Production Technique attribute)",
"sup": [
"Type"
]
},
{
"n": "Proxy",
"en": "Proxy",
"fr": "Proxy",
"es": "Proxy",
"c": "A Proxy represents (stands for) a Record Resource as it exists in a specific other Record Resource.",
"cm": "",
"sup": [
"Concept"
]
},
{
"n": "Record",
"en": "Record",
"fr": "Objet informationnel",
"es": "Documento",
"c": "Discrete information content formed and inscribed, at least once, by any method on any carrier in any persistent, recoverable form by an Agent in the course of life or work activity.",
"cm": "Corresponds to RiC-E04 (Record entity)",
"sup": [
"RecordResource"
]
},
{
"n": "RecordPart",
"en": "Record Part",
"fr": "Partie d’objet informationnel",
"es": "Componente documental",
"c": "Component of a Record with independent information content that contributes to the intellectual completeness of the Record.",
"cm": "Corresponds to RiC-E05 (Record Part entity)",
"sup": [
"RecordResource"
]
},
{
"n": "RecordResource",
"en": "Record Resource",
"fr": "Ressource archivistique",
"es": "Recurso documental",
"c": "Information produced or acquired and retained by an Agent in the course of life or work activity.",
"cm": "Corresponds to RiC-E02 (Record Resource entity)",
"sup": [
"Thing"
]
},
{
"n": "RecordResourceExtent",
"en": "Record Resource Extent",
"fr": "Mesure d’une ressource archivistique",
"es": "Extensión de recurso documental",
"c": "The quantity of information content, as human experienced, contained in a Record Resource.",
"cm": "Class implementation of RiC-A35 (Record Resource extent attribute)",
"sup": [
"Extent"
]
},
{
"n": "RecordResourceGeneticRelation",
"en": "Record Resource Genetic Relation",
"fr": "Relation génétique entre des ressources archivistiques",
"es": "Relación genética entre recursos documentales",
"c": "Connects two or more record resources when there is a genetic link between them. Genetic in this sense is as defined by diplomatics, i.e., the process by which a record resource is developed. This Relation is a generic, not oriented one.",
"cm": "Class implementation of RiC-R023 and RiC-023i relations",
"sup": [
"RecordResourceToRecordResourceRelation"
]
},
{
"n": "RecordResourceHoldingRelation",
"en": "Record Resource Holding Relation",
"fr": "Relation entre agents et ressources archivistiques ou instanciations conservées",
"es": "Relación entre agentes y recursos documentales que conservan",
"c": "Connects at least one Agent and one or more Record Resource or Instantiation that the Agent(s) hold(s) or held. The Agent(s) is the source of the Relation and the Record Resource(s) or Instantiation is the target.",
"cm": "Class implementation of RiC-R039 and RiC-039i relations",
"sup": [
"ManagementRelation"
]
},
{
"n": "RecordResourceToInstantiationRelation",
"en": "Record Resource to Instantiation Relation",
"fr": "Relation d’instanciation",
"es": "Relación de recurso documental a instanciación",
"c": "Connects a Record Resource to one or more Instantiations that instantiate it, and which either may exist or may have been lost or destroyed. The Record Resource is the source of the Relation and the Instantiation(s) is the target.",
"cm": "Class implementation of RiC-R025 and RiC-R025i relations",
"sup": [
"Relation"
]
},
{
"n": "RecordResourceToRecordResourceRelation",
"en": "Record Resource to Record Resource Relation",
"fr": "Relation entre ressources archivistiques",
"es": "Relación entre recursos documentales",
"c": "Connects at least two Record Resources. This Relation is a generic, not oriented one.",
"cm": "Class implementation of RiC-R022 and RiC-022i relations",
"sup": [
"Relation"
]
},
{
"n": "RecordSet",
"en": "Record Set",
"fr": "Ensemble d’objets informationnels",
"es": "Agrupación documental",
"c": "One or more records that are grouped together by an Agent based on the records sharing one or more attributes or relations.",
"cm": "Corresponds to RiC-E03 (Record Set entity)",
"sup": [
"RecordResource"
]
},
{
"n": "RecordSetType",
"en": "Record Set Type",
"fr": "Type d’ensemble d’objets informationnels",
"es": "Tipo de agrupación documental",
"c": "A broad categorization of the type of Record Set.",
"cm": "Corresponds to RiC-A36 (Record Set Type attribute)",
"sup": [
"Type"
]
},
{
"n": "RecordState",
"en": "Record State",
"fr": "État d’un objet informationnel",
"es": "Estado de documento",
"c": "Description of the production or reproduction status of a Record or Record Part.",
"cm": "Corresponds to RiC-A39 (State attribute)",
"sup": [
"Type"
]
},
{
"n": "Relation",
"en": "Relation",
"fr": "Relation",
"es": "Relación",
"c": "The top level relation class. It connects at least two Things. An instance of a Relation may have some datatype and object properties: a general description (datatype property) like any Thing; a certainty (for 'certain', 'quite probable', 'uncertain','unknown'); a date (use either the date datatype property or the Date class and isAssociatedWithDate object property); a state (relationState); a location (use the Place class and isAssociatedWithPlace object property); a source of information that can be used as an evidence for it (use either source datatype property or hasSource object property). This Relation is the most generic one; it is not oriented.",
"cm": "",
"sup": [
"Thing"
]
},
{
"n": "RepresentationType",
"en": "Representation Type",
"fr": "Type de représentation",
"es": "Tipo de grabación",
"c": "Method of recording the content type of an Instantiation",
"cm": "Corresponds to RiC-A37 (Representation Type attribute)",
"sup": [
"Type"
]
},
{
"n": "RoleType",
"en": "Role Type",
"fr": "Type de rôle",
"es": "Tipo de rol",
"c": "The role an Agent plays in some context (usually in some creation relation). Not to be confused with a Position (position of an agent in some group). For example, a Person who is the head of some Corporate Body may play the role of annotator (of a record) in a creation relation.",
"cm": "",
"sup": [
"Type"
]
},
{
"n": "Rule",
"en": "Rule",
"fr": "Règle",
"es": "Regla",
"c": "Conditions that govern the existence, responsibility, or authority of an Agent; or the performance of an Activity by an Agent; or that contribute to the distinct characteristics of things created or managed by an Agent.",
"cm": "Corresponds to RiC-E16 (Rule entity)",
"sup": [
"Thing"
]
},
{
"n": "RuleRelation",
"en": "Rule Relation",
"fr": "Relation impliquant une règle",
"es": "Relación con regla",
"c": "Connects at least one Rule to at least one Thing when it is associated with existence and lifecycle of the Thing. The Rule(s) is the source of the Relation, and the Thing(s) is the target.",
"cm": "Class implementation of RiC-R062 and RiC-R062i relations",
"sup": [
"Relation"
]
},
{
"n": "RuleType",
"en": "Rule Type",
"fr": "Type de règle",
"es": "Tipo de regla",
"c": "Categorization of a Rule.",
"cm": "Corresponds to RiC-A45 (Rule Type attribute).",
"sup": [
"Type"
]
},
{
"n": "SequentialRelation",
"en": "Sequential Relation",
"fr": "Relation séquentielle",
"es": "Relación secuencial",
"c": "Connects at least one Thing to at least one other Thing that follows or followed it in some sequence. The Relation is oriented from the first Thing(s) in the sequence to the following one(s): the first Thing(s) is the source, and the following Thing(s) is the target.",
"cm": "Class implementation of RiC-R008 and RiC-R008i relations",
"sup": [
"Relation"
]
},
{
"n": "SiblingRelation",
"en": "Sibling Relation",
"fr": "Relation de fratrie",
"es": "Relación familiar entre hermanos",
"c": "Connects at least two Persons, when they are siblings. This Relation is not oriented.",
"cm": "Class implementation of RiC-R048 and RiC-R048i relations",
"sup": [
"FamilyRelation"
]
},
{
"n": "SpouseRelation",
"en": "Spouse Relation",
"fr": "Relation matrimoniale",
"es": "Relación matrimonial entre personas",
"c": "Connects at least two Persons, when they are spouses. This Relation is not oriented.",
"cm": "Class implementation of RiC-R049 and RiC-R049i relations",
"sup": [
"FamilyRelation"
]
},
{
"n": "StudyAtRelation",
"en": "Study At Relation",
"fr": "Relation entre institution d’enseignement et étudiants",
"es": "Relación entre institución educativa y estudiantes",
"c": "Connects a Group (as an educational institution) to at least one Person who studied or study at this group. Both 'institution' and 'at' can be interpreted broadly. The Relation is oriented from the educational institution to the student(s): the former is the source of the Relation, and the latter is/are the target.",
"cm": "",
"sup": [
"MembershipRelation"
]
},
{
"n": "TeachingRelation",
"en": "Teaching Relation",
"fr": "Relation entre enseignants et étudiants",
"es": "Relación académica entre profesor y alumno",
"c": "Connects at least one Person to at least another Person who is or was their student. The Relation is oriented from the teacher(s) to the student(s): the teacher Person(s) is the source of the Relation, and the student Person(s) is the target.",
"cm": "Class implementation of RiC-R053 and RiC-R053i relations",
"sup": [
"KnowingRelation"
]
},
{
"n": "TemporalRelation",
"en": "Temporal Relation",
"fr": "Relation temporelle",
"es": "Relación temporal",
"c": "Connects at least one Thing to at least one other Thing that follows it in chronological order. The Relation is oriented chronologically: the preceding Thing(s) is the source of the Relation, the following Thing(s) is the target.",
"cm": "Class implementation of RiC-R009 and RiC-R009i relations",
"sup": [
"SequentialRelation"
]
},
{
"n": "Thing",
"en": "Thing",
"fr": "Chose",
"es": "Cosa",
"c": "Any idea, material thing, or event within the realm of human experience.",
"cm": "Corresponds to RiC-E01 (Thing entity)",
"sup": []
},
{
"n": "Title",
"en": "Title",
"fr": "Intitulé",
"es": "Título",
"c": "A name that is used for a Record Resource or a Rule",
"cm": "Class implementation of a specialization of RiC-A28 (Name attribute)",
"sup": [
"Name"
]
},
{
"n": "TitleType",
"en": "Title Type",
"fr": "Type de titre",
"es": "Tipo de título",
"c": "Categorization of a Title.",
"cm": "",
"sup": [
"Type"
]
},
{
"n": "Type",
"en": "Type",
"fr": "Type",
"es": "Tipo",
"c": "A superclass for any type of some thing. A type characterizes an entity.",
"cm": "",
"sup": [
"Concept"
]
},
{
"n": "TypeRelation",
"en": "Type Relation",
"fr": "Relation de catégorisation",
"es": "Tipo de relación",
"c": "Connects a category (a Type) and at least one Thing that belongs to this category. The Type(s) is the source of the Relation, and the Thing(s) is the target.",
"cm": "",
"sup": [
"Relation"
]
},
{
"n": "UnitOfMeasurement",
"en": "Unit Of Measurement",
"fr": "Unité de mesure",
"es": "Unidad de medida",
"c": "A definite magnitude of a quantity, defined and adopted by convention or by law, that is used as a standard for measurement of the same kind of quantity. Can be spacial units (cm, m), weight (g, kg), time (s, h), storage (MB, TB) or more informal units used in the archival context like number of boxes, pages or words.",
"cm": "",
"sup": [
"Concept"
]
},
{
"n": "WholePartRelation",
"en": "Whole Part Relation",
"fr": "Relation partitive",
"es": "Relación entre todo y parte",
"c": "Connects a Thing to at least one other Thing that is or was a portion or division of the whole Thing. The Relation is oriented from the Thing to its part(s): the Thing is the source of the Relation, and the part Thing(s) is the target.",
"cm": "Class implementation of RiC-R002 and RiC-R002i relations",
"sup": [
"Relation"
]
},
{
"n": "WorkRelation",
"en": "Work Relation",
"fr": "Relation de travail",
"es": "Relación profesional",
"c": "Connects at least two Agents that have or had some type of work relation in the course of their activities. This Relation is not oriented.",
"cm": "Class implementation of RiC-R046 and RiR046i relations",
"sup": [
"AgentToAgentRelation"
]
}
];

export const RICO_DATATYPE_PROPERTIES: RawDatatypeProperty[] = [
{
"n": "accruals",
"en": "accruals",
"fr": "accroissements",
"es": "ingresos",
"c": "Information on the anticipated accession(s) to the Record Set.",
"cm": "corresponds to RiC-A01 (Accruals attribute)",
"sup": [],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "accrualsStatus",
"en": "accruals status",
"fr": "statut des accroissements",
"es": "estado de los ingresos",
"c": "Information on the status of possible accruals",
"cm": "specialization of RiC-A01 (Accruals attribute)",
"sup": [],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "accumulationDate",
"en": "accumulation date",
"fr": "date d’accumulation",
"es": "fecha de acumulación",
"c": "A date at which a Record Resource or Instantiation was or will be accumulated.",
"cm": "",
"sup": [
"date"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "allMembersWithAccumulationDate",
"en": "all members with accumulation date",
"fr": "des membres ayant tous pour date d’accumulation",
"es": "todos sus miembros como fecha de acumulación",
"c": "Date at which all of the present or past members of a Record Set were or will be accumulated.",
"cm": "",
"sup": [
"date"
],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "allMembersWithCreationDate",
"en": "all members with creation date",
"fr": "des membres ayant tous pour date de création",
"es": "todos sus miembros como fecha de creación",
"c": "Date at which all of the present or past members of a Record Set were or will be created.",
"cm": "RiC-R081i ('has or had all members with creation date' relation).",
"sup": [
"beginningDate"
],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "altimetricSystem",
"en": "altimetric system",
"fr": "système altimétrique",
"es": "sistema altimétrico",
"c": "Reference system used for altitude",
"cm": "",
"sup": [
"referenceSystem"
],
"dom": [
"Coordinates"
],
"rng": "rdfs:Literal"
},
{
"n": "altitude",
"en": "altitude",
"fr": "altitude",
"es": "altitud",
"c": "The height of a Place above a reference level, especially above sea level.",
"cm": "",
"sup": [
"measure"
],
"dom": [
"Coordinates"
],
"rng": "rdfs:Literal"
},
{
"n": "authenticityNote",
"en": "authenticity note",
"fr": "note sur l’authenticité",
"es": "nota de autenticidad",
"c": "Information on the evidence that a Record Resource or Instantiation is what it purports to be, was created or sent by the said Agent at the said time, and has not been tampered with, corrupted, or forged.",
"cm": "Corresponds to RiC-A03 (Authenticity Note attribute)",
"sup": [
"note"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "authorizingMandate",
"en": "authorizing mandate",
"fr": "mandat",
"es": "norma de control",
"c": "Information on a Mandate that authorizes an Agent to perform an Activity.",
"cm": "",
"sup": [
"ruleFollowed"
],
"dom": [
"Agent"
],
"rng": "rdfs:Literal"
},
{
"n": "beginningDate",
"en": "beginning date",
"fr": "date de début",
"es": "fecha de inicio",
"c": "Date at which something began.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"date"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "birthDate",
"en": "birth date",
"fr": "date de naissance",
"es": "fecha de nacimiento",
"c": "Date at which a Person was born.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"beginningDate"
],
"dom": [
"Person"
],
"rng": "rdfs:Literal"
},
{
"n": "carrierExtent",
"en": "carrier extent",
"fr": "mesure du support",
"es": "extensión del soporte",
"c": "Number of physical units and/or physical dimensions of the carrier of an Instantiation. In order to manage an Instantiation of a record resource it is necessary to note the extent of the carrier as well as that of the Instantiation itself. Whether it is necessary to note dimensions, the number of relevant units, or both, depends on the nature of the carrier and particular business needs.",
"cm": "Corresponds to RiC-A04 (Carrier Extent attribute)",
"sup": [
"physicalOrLogicalExtent"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "classification",
"en": "classification",
"fr": "classification",
"es": "clasificación",
"c": "A term, number or alphanumeric string that is usually taken from an external classification vocabulary or scheme that qualifies a Record Resource.",
"cm": "Corresponds to RiC-A07 (Classification attribute)",
"sup": [],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "conditionsOfAccess",
"en": "conditions of access",
"fr": "conditions d’accès",
"es": "condiciones de acceso",
"c": "Terms and circumstances affecting the availability of a Record Resource or an Instantiation for consultation.",
"cm": "Corresponds to RiC-A08 (Conditions of Access attribute)",
"sup": [],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "conditionsOfUse",
"en": "conditions of use",
"fr": "conditions d’utilisation",
"es": "condiciones de uso",
"c": "Terms and circumstances affecting the use of a Record Resource or an Instantiation after access has been provided. Includes conditions governing reproduction of the Record Resource under applicable copyright (intellectual property) and/or property legislation or due to conservation status.",
"cm": "Corresponds to RiC-A09 (Conditions of Use attribute)",
"sup": [],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "creationDate",
"en": "creation date",
"fr": "date de création",
"es": "fecha de creación",
"c": "Date at which a Record Resource or Instantiation was or will be created.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"beginningDate"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "date",
"en": "date",
"fr": "date",
"es": "fecha",
"c": "Chronological information associated with an entity that contributes to its identification and contextualization.",
"cm": "Datatype property implementation of RiC-E18 (Date entity)",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "dateQualifier",
"en": "date qualifier",
"fr": "qualificatif de la date",
"es": "calificador de fecha",
"c": "A human readable qualification of a Date to indicate the level of precision or certainty.",
"cm": "Corresponds to RiC-A13 (Date Qualifier attribute)",
"sup": [],
"dom": [
"Date"
],
"rng": "rdfs:Literal"
},
{
"n": "deathDate",
"en": "death date",
"fr": "date de décès",
"es": "fecha de muerte",
"c": "Date at which a Person died.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"endDate"
],
"dom": [
"Person"
],
"rng": "rdfs:Literal"
},
{
"n": "derivationDate",
"en": "derivation date",
"fr": "date de dérivation",
"es": "fecha de derivación",
"c": "Date at which an Instantiation was or will be derived from another Instantiation.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"date"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "destructionDate",
"en": "destruction date",
"fr": "date de destruction",
"es": "fecha de destrucción",
"c": "Date at which a Record Resource or Instantiation was or will be destructed.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"endDate"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "endDate",
"en": "end date",
"fr": "date de fin",
"es": "fecha final",
"c": "Date at which something ended.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"date"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "expressedDate",
"en": "expressed date",
"fr": "date en langage naturel",
"es": "fecha expresada",
"c": "Natural language expression of a date. This property is a specialization of the name property. In order that the precise meaning of the date can be understood, information such as the calendar used or other specific context should be included.",
"cm": "Corresponds to RiC-A19 (Expressed Date attribute)",
"sup": [
"name",
"textualValue"
],
"dom": [
"Date"
],
"rng": "rdfs:Literal"
},
{
"n": "generalDescription",
"en": "general description",
"fr": "description générale",
"es": "descripción general",
"c": "General information about an entity. General description may be used to describe any entity. There are different appropriate uses for general description. First, while it is recommended that more specific properties be used in describing an entity, it may be desirable, for economic or other reasons, to describe two or more specific properties together. Second, general description may be used to describe one or more characteristics that are not otherwise accommodated in RiC-O. Third, it may be used to provide a succinct summary or abstract description in addition to more detailed specific description.",
"cm": "Corresponds to RiC-A43 (General Description attribute)",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "geodesicSystem",
"en": "geodesic system",
"fr": "système géodésique",
"es": "sistema geodésico",
"c": "Reference system used for geographical coordinates.",
"cm": "",
"sup": [
"referenceSystem"
],
"dom": [
"Coordinates"
],
"rng": "rdfs:Literal"
},
{
"n": "geographicalCoordinates",
"en": "geographical coordinates",
"fr": "coordonnées géographiques",
"es": "coordenadas geográficas",
"c": "Longitudinal and latitudinal information about a Place.",
"cm": "Corresponds to RiC-A11 (Coordinates attribute)",
"sup": [],
"dom": [
"Place"
],
"rng": "rdfs:Literal"
},
{
"n": "height",
"en": "height",
"fr": "hauteur",
"es": "altura",
"c": "Vertical dimension of an entity.",
"cm": "",
"sup": [
"measure"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "history",
"en": "history",
"fr": "histoire",
"es": "historia",
"c": "Summary of the development of an entity throughout its existence.",
"cm": "Corresponds to RiC-A21 (History attribute)",
"sup": [],
"dom": [
"Agent",
"Event",
"Instantiation",
"Place",
"RecordResource",
"Rule"
],
"rng": "rdfs:Literal"
},
{
"n": "identifier",
"en": "identifier",
"fr": "identifiant",
"es": "identificador",
"c": "A word, number, letter, symbol, or any combination of these used to uniquely identify or reference an individual instance of an entity within a specific information domain. Can include Global Persistent Identifiers (globally unique and persistently resolvable identifier for the entity) and/or Local Identifiers. Both the domain within which the identifier is unique, and the rules used in forming the identifier value should be provided with the identifier value.",
"cm": "Corresponds to RiC-A22 (Identifier attribute)",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "instantiationExtent",
"en": "Instantiation extent",
"fr": "mesure de l’instanciation",
"es": "soporte de instanciación",
"c": "Countable characteristics of an Instantiation expressed as a quantity.",
"cm": "Corresponds to RiC-A23 (Instantiation Extent attribute)",
"sup": [
"physicalOrLogicalExtent"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "instantiationStructure",
"en": "Instantiation structure",
"fr": "structure de l’instanciation",
"es": "estructura de la instanciación",
"c": "Information about the physical arrangement and composition of an Instantiation.",
"cm": "Specialization of RiC-A40 (Structure attribute)",
"sup": [
"structure"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "integrityNote",
"en": "integrity note",
"fr": "note sur l'intégrité",
"es": "nota de integridad",
"c": "Information about the known intellectual completeness of a Record Resource.",
"cm": "Corresponds to RiC-A24 (Integrity Note attribute)",
"sup": [
"note"
],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "lastModificationDate",
"en": "last modification date",
"fr": "date de dernière modification",
"es": "fecha de última modificación",
"c": "Date at which an entity was last updated.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"modificationDate"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "latitude",
"en": "latitude",
"fr": "latitude",
"es": "latitud",
"c": "Distance in degrees north or south of the equator.",
"cm": "",
"sup": [
"measure"
],
"dom": [
"Coordinates"
],
"rng": "rdfs:Literal"
},
{
"n": "length",
"en": "length",
"fr": "longueur",
"es": "longitud",
"c": "Length of an entity.",
"cm": "",
"sup": [
"measure"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "location",
"en": "location",
"fr": "localisation",
"es": "localización",
"c": "A delimitation of the physical territory of a Place. Used to describe basic human-readable text such as an address, a cadastral reference, or less precise information found in a Record.",
"cm": "Corresponds to RiC-A27 (Location attribute)",
"sup": [],
"dom": [
"Place"
],
"rng": "rdfs:Literal"
},
{
"n": "longitude",
"en": "longitude",
"fr": "longitude",
"es": "longitud",
"c": "Distance in degrees east or west of a prime meridian.",
"cm": "",
"sup": [
"measure"
],
"dom": [
"Coordinates"
],
"rng": "rdfs:Literal"
},
{
"n": "measure",
"en": "measure",
"fr": "mesure",
"es": "medida",
"c": "The extent, quantity, amount, or degree of an entity, as determined by measurement or calculation.",
"cm": "",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "migrationDate",
"en": "migration date",
"fr": "date de migration",
"es": "fecha de migración",
"c": "Date at which an Instantiation was or will be migrated.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"derivationDate"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "modificationDate",
"en": "modification date",
"fr": "date de modification",
"es": "fecha de modificación",
"c": "Date of the modification of an entity.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"date"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "mostMembersWithAccumulationDate",
"en": "most members with accumulation date",
"fr": "des membres dont la plupart ont pour date d’accumulation",
"es": "la mayoría de sus miembros como fecha de acumulación",
"c": "Date at which most of the present or past members of a Record Set were or will be accumulated.",
"cm": "",
"sup": [
"someMembersWithAccumulationDate"
],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "mostMembersWithCreationDate",
"en": "most members with creation date",
"fr": "des membres dont la plupart ont pour date de création",
"es": "la mayoría de sus miembros como fecha de creación",
"c": "Date at which most of the present or past members of a Record Set were or will be created.",
"cm": "RiC-R083i ('has or had most members with creation date' relation).",
"sup": [
"someMembersWithCreationDate"
],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "name",
"en": "name",
"fr": "nom",
"es": "nombre",
"c": "A label, title or term designating an entity in order to make it distinguishable from other similar entities.",
"cm": "Corrresponds to RiC-A28 (Name attribute)",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "normalizedDateValue",
"en": "normalized date value",
"fr": "valeur normalisée de la date",
"es": "valor normalizado de fecha",
"c": "Machine readable representation of the date based on a public technical standard.",
"cm": "Corresponds to RiC-A29 (Normalized Date attribute)",
"sup": [
"normalizedValue"
],
"dom": [
"Date"
],
"rng": "rdfs:Literal"
},
{
"n": "normalizedValue",
"en": "normalized value",
"fr": "valeur normalisée",
"es": "valor normalizado",
"c": "Value representation based on a standard, preferably machine-readable.",
"cm": "",
"sup": [
"textualValue"
],
"dom": [
"Appellation",
"Date"
],
"rng": "rdfs:Literal"
},
{
"n": "note",
"en": "note",
"fr": "note",
"es": "nota",
"c": "A short textual statement, that gives a little information on a specific feature of a Thing.",
"cm": "",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "physicalCharacteristicsNote",
"en": "physical characteristics note",
"fr": "note sur les caractéristiques physiques",
"es": "nota sobre las características físicas",
"c": "Information about the physical features, completeness, or conservation status of an Instantiation. Includes information about the physical nature and condition such as conservation status or the deterioration of an Instantiation (for example its carrier) affecting the ability to recover information.",
"cm": "Corresponds to RiC-A31 (Physical Characteristics Note attribute)",
"sup": [
"note"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "physicalOrLogicalExtent",
"en": "physical or logical extent",
"fr": "importance physique ou logique",
"es": "soporte físico o lógico",
"c": "Countable characteristics of the content of an entity expressed as a quantity.",
"cm": "",
"sup": [],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "productionTechnique",
"en": "production technique",
"fr": "technique de production",
"es": "técnica de produccióon",
"c": "The method used in the representation of information on an Instantiation.",
"cm": "Corresponds to RiC-A33 (Production Technique attribute)",
"sup": [],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "publicationDate",
"en": "publication date",
"fr": "date de publication",
"es": "fecha de publicación",
"c": "Date of the publication, in the past or in the future, of a Record Resource.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"date"
],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "qualityOfRepresentationNote",
"en": "quality of representation note",
"fr": "note sur la qualité de la représentation",
"es": "nota sobre la calidad de representación",
"c": "Characteristics of an Instantiation that affect the ability to recover the intellectual content. Such characteristics may be related to the methods used in creating the Instantiation or introduced subsequent to the creation through accident.",
"cm": "Corresponds to RiC-A34 (Quality of Representation Note attribute)",
"sup": [
"physicalCharacteristicsNote"
],
"dom": [
"Instantiation"
],
"rng": "rdfs:Literal"
},
{
"n": "quantity",
"en": "quantity",
"fr": "quantité",
"es": "cantidad",
"c": "Machine-readable quantity.",
"cm": "",
"sup": [
"textualValue"
],
"dom": [
"Extent"
],
"rng": "xsd:decimal"
},
{
"n": "rankInHierarchy",
"en": "rank in hierarchy",
"fr": "rang dans la hiérarchie",
"es": "rango en la jerarquía",
"c": "The rank of a Record Resource, or of a Proxy that stands for it, in a hierarchy.",
"cm": "",
"sup": [
"textualValue"
],
"dom": [
"RecordResource",
"Proxy"
],
"rng": "xsd:int"
},
{
"n": "rankInSequence",
"en": "rank in sequence",
"fr": "rang dans la séquence",
"es": "rango en la secuencia",
"c": "The rank of a Record Resource, or of a Proxy that stands for it, in a sequence.",
"cm": "",
"sup": [
"textualValue"
],
"dom": [
"RecordResource",
"Proxy"
],
"rng": "xsd:int"
},
{
"n": "recordResourceExtent",
"en": "Record Resource Extent",
"fr": "mesure de la ressource archivistique",
"es": "soporte de recurso documental",
"c": "The quantity of information content, as human experienced, contained in a Record Resource. The method and precision of expressing the quantity of information represented in a Record Resource will vary according to the kind of Record Resource being described, processing economy constraints, etc. For record sets, quantity may be expressed as number of records, or, for analogue records in particular, by the physical storage dimensions of the members of the Record Set. For individual records or record parts, quantity may be expressed in more precise terms.",
"cm": "Corresponds to RiC-A35 (Record Resource Extent attribute)",
"sup": [
"physicalOrLogicalExtent"
],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "recordResourceSourceOfInformation",
"en": "Record Resource source of information",
"fr": "source d’information de la ressource archivistique",
"es": "fuente de información de recurso documental",
"c": "Information about some source on which the content of a Record Resource is based.",
"cm": "",
"sup": [],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "recordResourceStructure",
"en": "Record Resource structure",
"fr": "structure de la ressource archivistique",
"es": "estructura de recurso documental",
"c": "Information about the intellectual arrangement and composition of a Record Resource. For Record and Record Part, it encompasses information about the intellectual composition of the record, the presence of record parts and their functions. For Record Set, it encompasses information about the methodology or criteria used for arranging the Record Set members or Record members within the containing Record Set",
"cm": "Specialization of RiC-A40 (Structure attribute)",
"sup": [
"structure"
],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "referenceSystem",
"en": "reference system",
"fr": "système de référence",
"es": "sistema de referencia",
"c": "Framework or standard used to represent an information.",
"cm": "",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "relationCertainty",
"en": "relation certainty",
"fr": "degré de certitude de la relation",
"es": "certeza de la relación",
"c": "Qualifies the level of certitude of the accuracy of a Relation.",
"cm": "Corresponds to RiC-RA01 (Certainty of Relation attribute)",
"sup": [],
"dom": [
"Relation"
],
"rng": "rdfs:Literal"
},
{
"n": "relationSource",
"en": "relation source",
"fr": "source de la relation",
"es": "fuente de la relación",
"c": "A source of information used for identifying and describing a Relation.",
"cm": "Corresponds to RiC-RA05 (Source of Relation attribute).",
"sup": [],
"dom": [
"Relation"
],
"rng": "rdfs:Literal"
},
{
"n": "relationState",
"en": "relation state",
"fr": "statut de la relation",
"es": "estado de la relación",
"c": "Used to qualify the state of a Relation (e. g. present, past, ongoing, unknown).",
"cm": "",
"sup": [],
"dom": [
"Relation"
],
"rng": "rdfs:Literal"
},
{
"n": "ruleFollowed",
"en": "rule followed",
"fr": "règle suivie",
"es": "regla aplicada",
"c": "The rule or conditions that govern the existence or lifecycle of a Thing.",
"cm": "",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "scopeAndContent",
"en": "scope and content",
"fr": "portée et contenu",
"es": "alcance y contenido",
"c": "Summary of the scope (such as time periods, geography) and content (such as subject matter, administrative processes) of a Record Resource. Provides a more complete summary of the informational content of the Record Resource highlighting the information conveyed in the Record Resource, why it was created, received, and/or maintained, and the agents connected to it. It may include description of relations with agents, activities, dates and places, or with other record resources.",
"cm": "Corresponds to RiC-A38 (Scope and Content attribute)",
"sup": [
"generalDescription"
],
"dom": [
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "sentimentOrEmotionExpressed",
"en": "sentiment or emotion expressed",
"fr": "sentiment ou émotion exprimés",
"es": "sentimiento o emoción expresados",
"c": "Specification of, or information about, the sentiment(s) or emotion(s) expressed by the content of a Record or a Record Part.",
"cm": "",
"sup": [
"scopeAndContent"
],
"dom": [
"Record",
"RecordPart"
],
"rng": "rdfs:Literal"
},
{
"n": "someMembersWithAccumulationDate",
"en": "some members with accumulation date",
"fr": "des membres ayant pour date d’accumulation",
"es": "algunos de sus miembros como fecha de acumulación",
"c": "Date at which some of the present or past members of a Record Set were or will be accumulated.",
"cm": "",
"sup": [
"date"
],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "someMembersWithCreationDate",
"en": "some members with creation date",
"fr": "des membres ayant pour date de création",
"es": "algunos de sus miembros como fecha de creación",
"c": "Date at which some of the present or past members of a Record Set were or will be created.",
"cm": "RiC-R082i ('has or had some members with creation date' relation).",
"sup": [
"beginningDate"
],
"dom": [
"RecordSet"
],
"rng": "rdfs:Literal"
},
{
"n": "structure",
"en": "structure",
"fr": "structure",
"es": "estructura",
"c": "Information about the intellectual arrangement and composition of a Record Resource or the physical arrangement and composition of an Instantiation. For Record and Record Part, it encompasses information about the intellectual composition of the record, the presence of record parts and their functions. For Record Set, it encompasses information about the methodology or criteria used for arranging the Record Set members or Record members within the containing Record Set. For Instantiation, it may comprise information about the composition of the physical elements of the instantiation",
"cm": "Corresponds to RiC-A40 (Structure attribute)",
"sup": [],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": "rdfs:Literal"
},
{
"n": "technicalCharacteristics",
"en": "technical characteristics",
"fr": "caractéristiques techniques",
"es": "características técnicas",
"c": "Describes any relevant physical or software feature of any device involved in the creation or management of a Record Resource.",
"cm": "Corresponds to RiC-A41 (Technical Characteristics attribute)",
"sup": [],
"dom": [
"Mechanism"
],
"rng": "rdfs:Literal"
},
{
"n": "textualValue",
"en": "textual value",
"fr": "valeur textuelle",
"es": "valor textual",
"c": "A textual expression of an Appellation or Date.",
"cm": "",
"sup": [],
"dom": [
"Appellation",
"Date",
"Extent"
],
"rng": "rdfs:Literal"
},
{
"n": "title",
"en": "title",
"fr": "intitulé",
"es": "título",
"c": "An identifying name of a Record Resource, Instantiation or Rule.",
"cm": "Specialization of RiC-A28 (Name attribute)",
"sup": [
"name"
],
"dom": [
"Instantiation",
"RecordResource",
"Rule"
],
"rng": "rdfs:Literal"
},
{
"n": "type",
"en": "type",
"fr": "type",
"es": "tipo",
"c": "A term used to characterize an entity.",
"cm": "",
"sup": [],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
},
{
"n": "unitOfMeasurement",
"en": "unit of measurement",
"fr": "unité de mesure",
"es": "unidad de medida",
"c": "A definite magnitude of a quantity, defined and adopted by convention or by law, that is used as a standard for measurement of the same kind of quantity. Can be spacial units (cm, m), weight (g, kg), time (s, h), storage (MB, TB) or more informal units used in the archival context like number of boxes, pages or words.",
"cm": "",
"sup": [],
"dom": [
"Extent"
],
"rng": "rdfs:Literal"
},
{
"n": "usedFromDate",
"en": "used from date",
"fr": "utilisé à partir de",
"es": "usado desde la fecha",
"c": "Date at which an Appellation was first used.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"beginningDate"
],
"dom": [
"Appellation"
],
"rng": "rdfs:Literal"
},
{
"n": "usedToDate",
"en": "used to date",
"fr": "utilisé jusqu’à",
"es": "usado hasta la fecha",
"c": "Date until an Appellation was used.",
"cm": "Datatype property specialized implementation of RiC-E18 (Date entity)",
"sup": [
"endDate"
],
"dom": [
"Appellation"
],
"rng": "rdfs:Literal"
},
{
"n": "width",
"en": "width",
"fr": "largeur",
"es": "anchura",
"c": "Horizontal dimension of an entity.",
"cm": "",
"sup": [
"measure"
],
"dom": [
"Thing"
],
"rng": "rdfs:Literal"
}
];

export const RICO_OBJECT_PROPERTIES: RawObjectProperty[] = [
{
"n": "activityIsContextOfRelation",
"en": "activity is context of relation",
"fr": "activité est le contexte de la relation",
"es": "actividad es contexto de relación",
"c": "Connects an Activity to an Agent Temporal Relation (when the Activity is transferred from an Agent to another one) or a Mandate Relation (the Mandate assigns the Activity to the Agent or defines it).",
"cm": "",
"sup": [
"thingIsContextOfRelation"
],
"dom": [
"Activity"
],
"rng": [
"AgentTemporalRelation",
"MandateRelation"
],
"inv": "asConcernsActivity"
},
{
"n": "affectsOrAffected",
"en": "affects or affected",
"fr": "affecte ou a affecté",
"es": "afecta o afectaba a",
"c": "Connects an Event to a Thing on which the Event has or had some significant impact.",
"cm": "RiC-R059 ('affects or affected' relation)",
"sup": [
"hasOrHadParticipant"
],
"dom": [
"Event"
],
"rng": [
"Thing"
],
"inv": "isOrWasAffectedBy"
},
{
"n": "agentHasOrHadLocation",
"en": "agent has or had location",
"fr": "agent a ou a eu pour localisation",
"es": "agente tiene o tenía como localización",
"c": "Inverse of 'is or was location of agent' object property.",
"cm": "",
"sup": [
"hasOrHadLocation",
"isAgentAssociatedWithPlace"
],
"dom": [
"Agent"
],
"rng": [
"Place"
],
"inv": "isOrWasLocationOfAgent"
},
{
"n": "asConcernsActivity",
"en": "as concerns activity",
"fr": "en ce qui concerne l’activité",
"es": "en cuanto a actividad",
"c": "Connects an Agent Temporal Relation or Mandate Relation, to an Activity that is, either transferred from an Agent to another one, or assigned by a Mandate to an Agent.",
"cm": "",
"sup": [
"relationHasContext"
],
"dom": [
"AgentTemporalRelation",
"MandateRelation"
],
"rng": [
"Activity"
],
"inv": "activityIsContextOfRelation"
},
{
"n": "authorizedBy",
"en": "authorized by",
"fr": "autorisé par",
"es": "controlado por",
"c": "Inverse of 'authorizes' object property.",
"cm": "RiC-R067i ('authorizedBy' relation)",
"sup": [
"isAssociatedWithRule"
],
"dom": [
"Agent"
],
"rng": [
"Mandate"
],
"inv": "authorizes",
"chain": {
"rel": "MandateRelation",
"dir": "ts"
}
},
{
"n": "authorizes",
"en": "authorizes",
"fr": "autorise",
"es": "controla",
"c": "Connects a Mandate to the Agent that the Mandate gives the authority or competencies to act.",
"cm": "RiC-R067 ('authorizes' relation)",
"sup": [
"isRuleAssociatedWith"
],
"dom": [
"Mandate"
],
"rng": [
"Agent"
],
"inv": "authorizedBy",
"chain": {
"rel": "MandateRelation",
"dir": "st"
}
},
{
"n": "authorizingAgent",
"en": "authorizing agent",
"fr": "autorisation donnée par l’agent",
"es": "autorización dada por el agente",
"c": "Connects a Mandate Relation to an Agent that assigns the Mandate.",
"cm": "",
"sup": [
"relationHasContext"
],
"dom": [
"MandateRelation"
],
"rng": [
"Agent"
],
"inv": "isAuthorizingAgentInMandateRelation"
},
{
"n": "contained",
"en": "contained",
"fr": "a contenu",
"es": "contenía",
"c": "Connects a Place to a Place that it contained in the past.",
"cm": "",
"sup": [
"containsOrContained",
"hadPart"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "wasContainedBy"
},
{
"n": "containsOrContained",
"en": "contains or contained",
"fr": "contient ou a contenu",
"es": "contiene o contenía",
"c": "Connects a Place to a region that is or was within it.",
"cm": "RiC-R007 ('contains or contained' relation)",
"sup": [
"hasOrHadPart",
"isAssociatedWithPlace",
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "isOrWasContainedBy"
},
{
"n": "containsTransitive",
"en": "contains transitive",
"fr": "contient transitif",
"es": "contiene transitivo",
"c": "Connects a Place to a Place that it contains, directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"containsOrContained",
"hasPartTransitive"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "isContainedByTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "creationWithRole",
"en": "creation with role",
"fr": "création avec pour rôle",
"es": "creación con el rol de",
"c": "Connects a Creation Relation to the Role Type that the creator Agent(s) has in the creation process",
"cm": "",
"sup": [
"relationHasContext"
],
"dom": [
"CreationRelation"
],
"rng": [
"RoleType"
],
"inv": "roleIsContextOfCreationRelation"
},
{
"n": "describesOrDescribed",
"en": "describes or described",
"fr": "décrit ou a décrit",
"es": "describe o describía",
"c": "Connects a Record Resource to a Thing that it describes or described.",
"cm": "RiC-R021 ('describes or described' relation)",
"sup": [
"hasOrHadSubject"
],
"dom": [
"RecordResource"
],
"rng": [
"Thing"
],
"inv": "isOrWasDescribedBy"
},
{
"n": "directlyContains",
"en": "contains directly",
"fr": "contient directement",
"es": "contiene directamente",
"c": "Connects a Place to another Place that it directly contains.",
"cm": "",
"sup": [
"containsTransitive",
"hasDirectPart"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "isDirectlyContainedBy"
},
{
"n": "directlyFollowsInSequence",
"en": "directly follows in sequence",
"fr": "suit directement dans la séquence",
"es": "sigue directamente en la secuencia",
"c": "Inverse of 'directly precedes in sequence' object property.",
"cm": "",
"sup": [
"followsInSequenceTransitive"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "directlyPrecedesInSequence"
},
{
"n": "directlyFollowsProxyInSequence",
"en": "directly follows proxy in sequence",
"fr": "suit directement le proxy dans la séquence",
"es": "sigue directamente el proxy en la secuencia",
"c": "Inverse of 'proxy directly precedes in sequence' object property.",
"cm": "",
"sup": [
"directlyFollowsInSequence",
"followsProxyInSequence"
],
"dom": [
"RecordResource"
],
"rng": [
"Proxy"
],
"inv": "proxyDirectlyPrecedesInSequence"
},
{
"n": "directlyIncludes",
"en": "directly includes",
"fr": "inclut directement",
"es": "incluye directamente",
"c": "Connects a Record Set to a Record or Record Set which it includes directly.",
"cm": "",
"sup": [
"hasDirectPart",
"includesTransitive"
],
"dom": [
"RecordSet"
],
"rng": [
"Record",
"RecordSet"
],
"inv": "isDirectlyIncludedIn"
},
{
"n": "directlyIncludesProxy",
"en": "directly includes proxy",
"fr": "inclut directement le proxy",
"es": "incluye directamente el proxy",
"c": "Inverse of 'proxy is directly included in' object property.",
"cm": "",
"sup": [
"hasDirectPart",
"includesProxy"
],
"dom": [
"RecordSet"
],
"rng": [
"Proxy"
],
"inv": "proxyIsDirectlyIncludedIn"
},
{
"n": "directlyPrecedesInSequence",
"en": "directly precedes in sequence",
"fr": "précède directement dans la séquence",
"es": "precede directamente en la secuencia",
"c": "Connects a Thing to a Thing that it precedes directly in some sequence (not necessarily defined or characterised chronologically).",
"cm": "",
"sup": [
"precedesInSequenceTransitive"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "directlyFollowsInSequence"
},
{
"n": "directlyPrecedesProxyInSequence",
"en": "directly precedes proxy in sequence",
"fr": "précède directement le proxy dans la séquence",
"es": "precede directamente el proxy en la secuencia",
"c": "Connects a Record Resource to a Proxy of a Record Resource that it precedes directly in some sequence (not necessarily defined or characterised chronologically).",
"cm": "",
"sup": [
"directlyPrecedesInSequence",
"precedesProxyInSequence"
],
"dom": [
"RecordResource"
],
"rng": [
"Proxy"
],
"inv": "proxyDirectlyFollowsInSequence"
},
{
"n": "documentedBy",
"en": "documented by",
"fr": "est documenté par",
"es": "se documenta en",
"c": "Inverse of 'documents' object property.",
"cm": "RiC-R033i ('documented by' relation)",
"sup": [
"isOrganicOrFunctionalProvenanceOf",
"resultsOrResultedIn"
],
"dom": [
"Activity"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "documents",
"chain": {
"rel": "ActivityDocumentationRelation",
"dir": "ts"
}
},
{
"n": "documents",
"en": "documents",
"fr": "documente",
"es": "documenta",
"c": "Connects a Record Resource or an Instantiation to the Activity that generates the Record Resource or Instantiation.",
"cm": "RiC-R033 ('documents' relation)",
"sup": [
"hasOrganicOrFunctionalProvenance",
"resultsOrResultedFrom"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Activity"
],
"inv": "documentedBy",
"chain": {
"rel": "ActivityDocumentationRelation",
"dir": "st"
}
},
{
"n": "evidences",
"en": "evidences",
"fr": "atteste de",
"es": "evidencia",
"c": "Connects a Record Resource to a Relation, when the first is used for proving the existence of the second one, or for describing it.",
"cm": "Inverse of 'is evidenced by' object property.",
"sup": [
"thingIsConnectedToRelation"
],
"dom": [
"RecordResource"
],
"rng": [
"Relation"
],
"inv": "isEvidencedBy"
},
{
"n": "existsOrExistedIn",
"en": "exists or existed in",
"fr": "existe ou a existé dans",
"es": "existe o existía en",
"c": "Connects a Position to a Group in which that Position exists or existed, or that is defined by that Group's organizational structure.",
"cm": "RiC-R056 ('exists or existed in' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Position"
],
"rng": [
"Group"
],
"inv": "hasOrHadPosition",
"chain": {
"rel": "PositionToGroupRelation",
"dir": "st"
}
},
{
"n": "expressesOrExpressed",
"en": "expresses or expressed",
"fr": "exprime ou a exprimé",
"es": "expresa o expresaba",
"c": "Inverse of 'is or was expressed by' object property.",
"cm": "RiC-R064i ('expresses or expressed' relation)",
"sup": [
"isAssociatedWithRule"
],
"dom": [
"RecordResource"
],
"rng": [
"Rule"
],
"inv": "isOrWasExpressedBy"
},
{
"n": "followedInSequence",
"en": "followed in sequence",
"fr": "a suivi dans la séquence",
"es": "seguía en la secuencia transitivo",
"c": "Connects a Thing to a Thing that it followed in some sequence (not necessarily defined or characterised chronologically) in the past.",
"cm": "",
"sup": [
"followsOrFollowed"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "precededInSequence"
},
{
"n": "followsInSequenceTransitive",
"en": "follows in sequence transitive",
"fr": "suit dans la séquence transitif",
"es": "sigue en la secuencia transitivo",
"c": "Inverse of 'precedes in sequence transitive' object property.",
"cm": "",
"sup": [
"followsOrFollowed"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "precedesInSequenceTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "followsInTime",
"en": "follows in time",
"fr": "suit dans le temps",
"es": "sigue en el tiempo a",
"c": "Inverse of 'precedes in time' object property. This is a transitive relation.",
"cm": "RiC-R009i ('follows in time' relation)",
"sup": [
"followsOrFollowed"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "precedesInTime",
"chr": [
"TransitiveProperty"
],
"chain": {
"rel": "TemporalRelation",
"dir": "ts"
}
},
{
"n": "followsOrFollowed",
"en": "follows or followed",
"fr": "suit ou a suivi",
"es": "sigue o seguía a",
"c": "Inverse of 'precedes or preceded' object property.",
"cm": "RiC-R008i ('follows or followed' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "precedesOrPreceded",
"chain": {
"rel": "SequentialRelation",
"dir": "ts"
}
},
{
"n": "followsProxyInSequence",
"en": "follows proxy in sequence",
"fr": "suit le proxy dans la séquence",
"es": "sigue el proxy en la secuencia",
"c": "Inverse of 'proxy precedes in sequence' object property.",
"cm": "",
"sup": [
"followsInSequenceTransitive"
],
"dom": [
"RecordResource"
],
"rng": [
"Proxy"
],
"inv": "proxyPrecedesInSequence"
},
{
"n": "hadComponent",
"en": "had component",
"fr": "a eu pour composant",
"es": "tenía como componente",
"c": "Connects an Instantiation to another Instantiation that was its component in the past.",
"cm": "",
"sup": [
"hadPart",
"hasOrHadComponent"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "wasComponentOf"
},
{
"n": "hadConstituent",
"en": "had constituent",
"fr": "a eu pour constituant",
"es": "tenía como elemento constitutivo",
"c": "Connects a Record or Record Part to another Record or Record Part that was its constituent in the past.",
"cm": "",
"sup": [
"hadPart",
"hasOrHadConstituent"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "wasConstituentOf"
},
{
"n": "hadPart",
"en": "had part",
"fr": "a eu pour partie",
"es": "tenía como parte",
"c": "Connects a Thing to a Thing that was a constitutive or component part of that Thing in the past.",
"cm": "",
"sup": [
"hasOrHadPart"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "wasPartOf"
},
{
"n": "hadSubdivision",
"en": "had subdivision",
"fr": "a eu pour subdivision",
"es": "tenía como subdivisión",
"c": "Connects a Group to one of its past subdivisions.",
"cm": "",
"sup": [
"hadPart",
"hadSubordinate",
"hasOrHadSubdivision"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "wasSubdivisionOf"
},
{
"n": "hadSubevent",
"en": "had subevent",
"fr": "a été constitué de l’événement",
"es": "tenía como parte de evento",
"c": "Connects a past Event to one of a series of past Events that constituted that original, broader, past Event.",
"cm": "",
"sup": [
"hadPart",
"hasOrHadSubevent"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "wasSubeventOf"
},
{
"n": "hadSubordinate",
"en": "had subordinate",
"fr": "a eu pour subalterne",
"es": "tenía como subordinado o subordinada a",
"c": "Connects an Agent to an Agent that was hierarchically inferior in the past.",
"cm": "",
"sup": [
"hasOrHadSubordinate"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "wasSubordinateTo"
},
{
"n": "hasAccumulationDate",
"en": "has accumulation date",
"fr": "a pour date d'accumulation",
"es": "tiene como fecha de acumulación",
"c": "Inverse of 'is accumulation date of' object property.",
"cm": "",
"sup": [
"hasOrganicProvenanceDate"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Date"
],
"inv": "isAccumulationDateOf",
"chain": {
"rel": "AccumulationRelation",
"dir": "sd"
}
},
{
"n": "hasAccumulator",
"en": "has accumulator",
"fr": "est accumulé par",
"es": "tiene como acumulador a",
"c": "Connects a Record Resource or an Instantiation to the Agent that accumulates it, be it intentionally (collecting) or not (receiving in the course of its activities).",
"cm": "RiC-R028 ('has accumulator' relation)",
"sup": [
"hasOrganicProvenance"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isAccumulatorOf",
"chain": {
"rel": "AccumulationRelation",
"dir": "st"
}
},
{
"n": "hasActivityType",
"en": "has activity type",
"fr": "a pour type d’activité",
"es": "tiene como tipo de actividad",
"c": "Connects an Activity to an Activity Type that categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Activity"
],
"rng": [
"ActivityType"
],
"inv": "isActivityTypeOf"
},
{
"n": "hasAddressee",
"en": "has addressee",
"fr": "a pour destinataire",
"es": "se dirige a",
"c": "Connects a Record Resource or an Instantiation to the Agent that it is addressed to.",
"cm": "RiC-R032 ('has addressee' relation)",
"sup": [
"hasOrganicProvenance"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isAddresseeOf"
},
{
"n": "hasAncestor",
"en": "has ancestor",
"fr": "a pour ancêtre",
"es": "tiene como ancestro a",
"c": "Inverse of 'has descendant' object property. This is a transitive relation.",
"cm": "RiC-R017i (has ancestor relation)",
"sup": [
"hasFamilyAssociationWith",
"isSuccessorOf"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "hasDescendant",
"chr": [
"TransitiveProperty"
],
"chain": {
"rel": "DescendanceRelation",
"dir": "ts"
}
},
{
"n": "hasAuthor",
"en": "has author",
"fr": "a pour responsable intellectuel",
"es": "tiene como autor a",
"c": "Connects a Record to the Group, Person or Position that is responsible for conceiving and formulating the information contained in the Record.",
"cm": "RiC-R079 ('has author' relation)",
"sup": [
"hasCreator"
],
"dom": [
"Record"
],
"rng": [
"Group",
"Person",
"Position"
],
"inv": "isAuthorOf",
"chain": {
"rel": "AuthorshipRelation",
"dir": "st"
}
},
{
"n": "hasBeginningDate",
"en": "has beginning date",
"fr": "a pour date de début",
"es": "tiene como fecha de inicio",
"c": "Inverse of 'is beginning date of' object property.",
"cm": "RiC-R069i ('has beginning date' relation)",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"Thing"
],
"rng": [
"Date"
],
"inv": "isBeginningDateOf"
},
{
"n": "hasBirthDate",
"en": "has birth date",
"fr": "a pour date de naissance",
"es": "tiene como fecha de nacimiento",
"c": "Inverse of 'is birth date of' object property.",
"cm": "RiC-R070i ('has birth date' relation)",
"sup": [
"hasBeginningDate"
],
"dom": [
"Person"
],
"rng": [
"Date"
],
"inv": "isBirthDateOf"
},
{
"n": "hasBirthPlace",
"en": "has birth place",
"fr": "a pour lieu de naissance",
"es": "tiene como lugar de nacimiento",
"c": "Inverse of 'is birth place of' object property.",
"cm": "",
"sup": [
"isAgentAssociatedWithPlace"
],
"dom": [
"Person"
],
"rng": [
"Place"
],
"inv": "isBirthPlaceOf"
},
{
"n": "hasCarrierType",
"en": "has carrier type",
"fr": "a pour type de support",
"es": "tiene como tipo de soporte",
"c": "Connects an Instantiation to a Carrier Type which categorizes its carrier.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Instantiation"
],
"rng": [
"CarrierType"
],
"inv": "isCarrierTypeOf"
},
{
"n": "hasChild",
"en": "has child",
"fr": "a pour enfant",
"es": "tiene como hijo o hija a",
"c": "Connects a Person to one of their children.",
"cm": "RiC-R018 ('has child' relation)",
"sup": [
"hasDescendant"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "isChildOf",
"chain": {
"rel": "ChildRelation",
"dir": "st"
}
},
{
"n": "hasCollector",
"en": "has collector",
"fr": "est collecté par",
"es": "tiene como coleccionista a",
"c": "Connects a Record Resource or an Instantiation to the Agent that collects it intentionally, i.e., the Agent is a collector.",
"cm": "RiC-R030 ('has collector' relation)",
"sup": [
"hasAccumulator"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isCollectorOf"
},
{
"n": "hasComponentTransitive",
"en": "has component transitive",
"fr": "a pour composant transitif",
"es": "tiene como componente transitivo",
"c": "Connects an Instantiation to another Instantiation that is, directly or indirectly, a component of that Instantiation. This is a transitive relation.",
"cm": "",
"sup": [
"hasOrHadComponent",
"hasPartTransitive"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "isComponentOfTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "hasConstituentProxy",
"en": "has constituent proxy",
"fr": "a pour constituant le proxy",
"es": "tiene como elemento constitutivo el proxy",
"c": "Inverse of 'proxy is constituent of' object property.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Proxy"
],
"inv": "proxyIsConstituentOf"
},
{
"n": "hasConstituentTransitive",
"en": "has constituent transitive",
"fr": "a pour constituant transitif",
"es": "tiene como elemento constitutivo transitivo",
"c": "Connects a Record or Record Part to another Record or Record Part that is its constituent, directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"hasOrHadConstituent",
"hasPartTransitive"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isConstituentOfTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "hasContentOfType",
"en": "has content of type",
"fr": "a pour type de contenu",
"es": "tiene como tipo de contenido",
"c": "Connects a Record or a Record Part to a Content Type which categorizes its content.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"ContentType"
],
"inv": "isContentTypeOf"
},
{
"n": "hasContentWhichMainlyRepresents",
"en": "has content which mainly represents",
"fr": "a un contenu qui représente principalement",
"es": "tiene contenido que representa principalmente",
"c": "Connects a Record or a Record Part to a Thing that its content mainly represents.",
"cm": "",
"sup": [
"hasContentWhichRepresents",
"hasOrHadMainSubject"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Thing"
],
"inv": "isMainThingRepresentedByContentOf"
},
{
"n": "hasContentWhichRepresents",
"en": "has content which represents",
"fr": "a un contenu qui représente",
"es": "tiene contenido que representa",
"c": "Connects a Record or a Record Part to a Thing that its content represents.",
"cm": "",
"sup": [
"hasOrHadSubject"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Thing"
],
"inv": "isRepresentedByContentOf"
},
{
"n": "hasCopy",
"en": "has copy",
"fr": "a pour copie",
"es": "tiene como copia",
"c": "Connects a Record Resource to a copy of that Record Resource.",
"cm": "RiC-R012 ('has copy' relation)",
"sup": [
"hasGeneticLinkToRecordResource",
"precedesInTime"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"inv": "isCopyOf"
},
{
"n": "hasCreationDate",
"en": "has creation date",
"fr": "a pour date de création",
"es": "tiene como fecha de creación",
"c": "Inverse of 'is creation date of' object property",
"cm": "RiC-R080i ('has creation date' relation)",
"sup": [
"hasBeginningDate",
"hasOrganicProvenanceDate"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Date"
],
"inv": "isCreationDateOf",
"chain": {
"rel": "CreationRelation",
"dir": "sd"
}
},
{
"n": "hasCreator",
"en": "has creator",
"fr": "a pour créateur",
"es": "tiene como creador a",
"c": "Connects a Record Resource or an Instantiation to an Agent that is either responsible for all or some of the content of the Record Resource or is a contributor to the genesis or production of an Instantiation.",
"cm": "RiC-R027 ('has creator' relation)",
"sup": [
"hasOrganicProvenance"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isCreatorOf",
"chain": {
"rel": "CreationRelation",
"dir": "st"
}
},
{
"n": "hasDateType",
"en": "has date type",
"fr": "a pour type de date",
"es": "tiene como tipo de fecha",
"c": "Connects a Date to its Date Type.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Date"
],
"rng": [
"DateType"
],
"inv": "isDateTypeOf"
},
{
"n": "hasDeathDate",
"en": "has death date",
"fr": "a pour date de décès",
"es": "tiene como fecha de muerte",
"c": "Inverse of 'is death date of' object property.",
"cm": "RiC-R072i ('has death date' relation)",
"sup": [
"hasEndDate"
],
"dom": [
"Person"
],
"rng": [
"Date"
],
"inv": "isDeathDateOf"
},
{
"n": "hasDeathPlace",
"en": "has death place",
"fr": "a pour lieu de décès",
"es": "tiene como lugar de muerte",
"c": "Inverse of 'is death place of' object property.",
"cm": "",
"sup": [
"isAgentAssociatedWithPlace"
],
"dom": [
"Person"
],
"rng": [
"Place"
],
"inv": "isDeathPlaceOf"
},
{
"n": "hasDerivationDate",
"en": "has derivation date",
"fr": "a pour date de dérivation",
"es": "tiene como fecha de derivación",
"c": "Inverse of 'is derivation date of' object property.",
"cm": "",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"Instantiation"
],
"rng": [
"Date"
],
"inv": "isDerivationDateOf",
"chain": {
"rel": "DerivationRelation",
"dir": "sd"
}
},
{
"n": "hasDescendant",
"en": "has descendant",
"fr": "a pour descendant",
"es": "tiene como descendiente a",
"c": "Connects a Person to one of their descendants. This is a transitive relation.",
"cm": "RiC-R017 ('has descendant' relation)",
"sup": [
"hasFamilyAssociationWith",
"hasSuccessor"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "hasAncestor",
"chr": [
"TransitiveProperty"
],
"chain": {
"rel": "DescendanceRelation",
"dir": "st"
}
},
{
"n": "hasDestructionDate",
"en": "has destruction date",
"fr": "a pour date de destruction",
"es": "tiene como fecha de destrucción",
"c": "Inverse of 'is destruction date of' object property.",
"cm": "",
"sup": [
"hasEndDate"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Date"
],
"inv": "isDestructionDateOf"
},
{
"n": "hasDirectComponent",
"en": "has direct component",
"fr": "a directement pour composant",
"es": "tiene directamente como componente",
"c": "Connects an Instantiation to another Instantiation that is its direct component.",
"cm": "",
"sup": [
"hasComponentTransitive",
"hasDirectPart"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "isDirectComponentOf"
},
{
"n": "hasDirectConstituent",
"en": "has direct constituent",
"fr": "a directement pour constituant",
"es": "tiene directamente como elemento constitutivo",
"c": "Connects a Record or Record Part to another Record or Record Part that is its direct constituent.",
"cm": "",
"sup": [
"hasConstituentTransitive",
"hasDirectPart"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isDirectConstituentOf"
},
{
"n": "hasDirectConstituentProxy",
"en": "has direct constituent proxy",
"fr": "a pour constituant direct le proxy",
"es": "tiene como directo elemento constitutivo el proxy",
"c": "Inverse of 'proxy is direct constituent of' object property.",
"cm": "",
"sup": [
"hasConstituentProxy",
"hasDirectPart"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Proxy"
],
"inv": "proxyIsDirectConstituentOf"
},
{
"n": "hasDirectPart",
"en": "has direct part",
"fr": "a directement pour partie",
"es": "tiene directamente como parte",
"c": "Connects a Thing to a Thing that is a direct constitutive or component part of that Thing.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "isDirectPartOf"
},
{
"n": "hasDirectSubdivision",
"en": "has direct subdivision",
"fr": "a directement pour subdivision",
"es": "tiene directamente como subdivisión",
"c": "Connects a Group to one of its direct subdivisions.",
"cm": "",
"sup": [
"hasDirectPart",
"hasDirectSubordinate",
"hasSubdivisionTransitive"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "isDirectSubdivisionOf"
},
{
"n": "hasDirectSubevent",
"en": "has direct subevent",
"fr": "est directement constitué de l’événement",
"es": "tiene directamente como parte de evento",
"c": "Connects an ongoing Event to one of a series of Events that directly constitute that broader, ongoing Event.",
"cm": "",
"sup": [
"hasDirectPart",
"hasSubeventTransitive"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "isDirectSubeventOf"
},
{
"n": "hasDirectSubordinate",
"en": "has direct subordinate",
"fr": "a directement pour subalterne",
"es": "tiene directamente como subordinado o subordinada a",
"c": "Connects an Agent to an Agent that is its direct subordinate.",
"cm": "",
"sup": [
"hasSubordinateTransitive"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "isDirectSubordinateTo"
},
{
"n": "hasDocumentaryFormType",
"en": "has documentary form type",
"fr": "a pour type d’objet informationnel",
"es": "tiene como tipo documental",
"c": "Connects a Record or Record Part to its Documentary Form Type.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"DocumentaryFormType"
],
"inv": "isDocumentaryFormTypeOf"
},
{
"n": "hasDraft",
"en": "has draft",
"fr": "a pour ébauche",
"es": "tiene como borrador",
"c": "Inverse of 'is draft of' object property.",
"cm": "RiC-011i ('has draft' relation)",
"sup": [
"followsInTime",
"hasGeneticLinkToRecordResource"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isDraftOf"
},
{
"n": "hasEndDate",
"en": "has end date",
"fr": "a pour date de fin",
"es": "tiene como fecha final",
"c": "Inverse of 'is end date of' object property.",
"cm": "RiC-R071i ('has end date' relation)",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"Thing"
],
"rng": [
"Date"
],
"inv": "isEndDateOf"
},
{
"n": "hasEventType",
"en": "has event type",
"fr": "a pour type d’événement",
"es": "tiene como tipo de evento",
"c": "Connects an Event to an Event Type which categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Event"
],
"rng": [
"EventType"
],
"inv": "isEventTypeOf"
},
{
"n": "hasExtent",
"en": "has extent",
"fr": "a pour mesure",
"es": "tiene como extensión",
"c": "Connects a Record Resource or Instantiation to an Extent",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Extent"
],
"inv": "isExtentOf"
},
{
"n": "hasExtentType",
"en": "has extent type",
"fr": "a pour type de mesure",
"es": "tiene como tipo de extensión",
"c": "Connects an Extent to an Extent Type that categorizes what is being measured.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Extent"
],
"rng": [
"ExtentType"
],
"inv": "isExtentTypeOf"
},
{
"n": "hasFamilyAssociationWith",
"en": "has family association with",
"fr": "a une relation familiale avec",
"es": "tiene asociación familiar con",
"c": "Connects two Persons that have some type of family link, i.e. belong to the same family. This relation is symmetric.",
"cm": "RiC-R047 ('has family association with' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "FamilyRelation",
"dir": "sym"
}
},
{
"n": "hasFamilyType",
"en": "has family type",
"fr": "a pour type de famille",
"es": "tiene como tipo de familia",
"c": "Connects a Family to a Family Type that categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Family"
],
"rng": [
"FamilyType"
],
"inv": "isFamilyTypeOf"
},
{
"n": "hasGeneticLinkToRecordResource",
"en": "has genetic link to record resource",
"fr": "a une relation génétique avec la ressource archivistique",
"es": "tiene vínculo de origen con recurso documental",
"c": "Connects two Record Resources when there is a genetic link between them. Genetic in this sense is as defined by diplomatics, i.e. the process by which a Record Resource is developed. This relation is symmetric.",
"cm": "RiC-R023 ('has genetic link to record resource' relation)",
"sup": [
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "RecordResourceGeneticRelation",
"dir": "sym"
}
},
{
"n": "hasIdentifierType",
"en": "has identifier type",
"fr": "a pour type d’identifiant",
"es": "tiene como tipo de identificador",
"c": "Connects an Identifier and an Identifier Type that categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Identifier"
],
"rng": [
"IdentifierType"
],
"inv": "isIdentifierTypeOf"
},
{
"n": "hasMigrationDate",
"en": "has migration date",
"fr": "a pour date de migration",
"es": "tiene como fecha de migración",
"c": "Inverse of 'is migration date of' object property.",
"cm": "",
"sup": [
"hasDerivationDate"
],
"dom": [
"Instantiation"
],
"rng": [
"Date"
],
"inv": "isMigrationDateOf",
"chain": {
"rel": "MigrationRelation",
"dir": "sd"
}
},
{
"n": "hasModificationDate",
"en": "has modification date",
"fr": "a pour date de modification",
"es": "tiene como fecha de modificación",
"c": "Inverse of 'is modification date of' object property.",
"cm": "RiC-R073i ('has modification date' relation)",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"Thing"
],
"rng": [
"Date"
],
"inv": "isModificationDateOf"
},
{
"n": "hasOrHadAgentName",
"en": "has or had agent name",
"fr": "a ou a eu pour nom d’agent",
"es": "tiene o tenía como nombre de agente",
"c": "Connects an Agent and (one of) its present or past Agent Name.",
"cm": "",
"sup": [
"hasOrHadName"
],
"dom": [
"Agent"
],
"rng": [
"AgentName"
],
"inv": "isOrWasAgentNameOf"
},
{
"n": "hasOrHadAllMembersWithAccumulationDate",
"en": "has or had all members with accumulation date",
"fr": "inclut ou a inclus des membres ayant tous pour date d'accumulation",
"es": "incluye o incluía miembros, todos como fecha de acumulación",
"c": "Inverse of 'is or was accumulation date of all members of' object property.",
"cm": "",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"RecordSet"
],
"rng": [
"Date"
],
"inv": "isOrWasAccumulationDateOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithContentType",
"en": "has or had all members with content type",
"fr": "inclut ou a inclus des membres ayant tous pour type de contenu",
"es": "incluye o incluía miembros, todos con tipo de contenido",
"c": "Connects a Record Set and a Content Type that categorizes all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadAllMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"ContentType"
],
"inv": "isOrWasContentTypeOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithCreationDate",
"en": "has or had all members with creation date",
"fr": "inclut ou a inclus des membres ayant tous pour date de création",
"es": "incluye o incluía miembros, todos con fecha de creación",
"c": "Inverse of 'is or was creation date of all members of' object property.",
"cm": "RiC-R081i ('has or had all members with creation date' relation)",
"sup": [
"hasBeginningDate"
],
"dom": [
"RecordSet"
],
"rng": [
"Date"
],
"inv": "isOrWasCreationDateOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithDocumentaryFormType",
"en": "has or had all members with documentary form type",
"fr": "inclut ou a inclus des membres ayant tous pour type",
"es": "incluye o incluía miembros, todos con tipo documental",
"c": "Connects a Record Set and a Documentary Form Type that categorizes all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadAllMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"DocumentaryFormType"
],
"inv": "isOrWasDocumentaryFormTypeOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithLanguage",
"en": "has or had all members with language",
"fr": "inclut ou a inclus des membres ayant tous pour langue",
"es": "incluye o incluía miembros, todos con lengua",
"c": "Connects a Record Set and a Language used by all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordSet"
],
"rng": [
"Language"
],
"inv": "isOrWasLanguageOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithLegalStatus",
"en": "has or had all members with legal status",
"fr": "inclut ou a inclus des membres ayant tous pour statut légal",
"es": "incluye o incluía miembros, todos con status jurídico",
"c": "Connects a Record Set and a Legal Status that categorizes all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadAllMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"LegalStatus"
],
"inv": "isOrWasLegalStatusOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithMainSubject",
"en": "has or had all members with main subject",
"fr": "inclut ou a inclus des membres ayant tous pour principal sujet",
"es": "incluye o incluía miembros, todos con matería principal",
"c": "Connects a Record Set and a Thing that is the main subject of all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadAllMembersWithSubject",
"hasOrHadMainSubject"
],
"dom": [
"RecordSet"
],
"rng": [
"Thing"
],
"inv": "isOrWasMainSubjectOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithRecordState",
"en": "has or had all members with record state",
"fr": "inclut ou a inclus des membres ayant tous pour état",
"es": "incluye o incluía miembros, todos con estado de documento",
"c": "Connects a Record Set and a Record State that categorizes all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadAllMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"RecordState"
],
"inv": "isOrWasRecordStateOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithSubject",
"en": "has or had all members with subject",
"fr": "inclut ou a inclus des membres ayant tous pour sujet",
"es": "incluye o incluía miembros, todos con matería",
"c": "Connects a Record Set and a Thing that is the subject of all the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSubject"
],
"dom": [
"RecordSet"
],
"rng": [
"Thing"
],
"inv": "isOrWasSubjectOfAllMembersOf"
},
{
"n": "hasOrHadAllMembersWithType",
"en": "has or had all members with type",
"fr": "inclut ou a inclus des membres ayant tous pour type",
"es": "incluye o incluía miembros, todos con tipo",
"c": "Connects a Record Set and a Type to which all the Records or Record Parts that are or were included in the Record Set belong.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordSet"
],
"rng": [
"Type"
],
"inv": "isOrWasTypeOfAllMembersOf"
},
{
"n": "hasOrHadAnalogueInstantiation",
"en": "has or had analogue instantiation",
"fr": "a ou a eu pour instanciation analogique",
"es": "tiene o tenía como instanciación analogica",
"c": "Connects a record resource to one of its analogue instantiations, whether it exists or has been lost or destroyed.",
"cm": "",
"sup": [
"hasOrHadInstantiation"
],
"dom": [
"RecordResource"
],
"rng": [
"Instantiation"
],
"inv": "isOrWasAnalogueInstantiationOf"
},
{
"n": "hasOrHadAppellation",
"en": "has or had appellation",
"fr": "a ou a eu pour appellation",
"es": "tiene o tenía como denominación",
"c": "Connects a Thing to an Appellation that is or was used for designating it.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Appellation"
],
"inv": "isOrWasAppellationOf",
"chain": {
"rel": "AppellationRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadAuthorityOver",
"en": "has or had authority over",
"fr": "a ou a eu autorité sur",
"es": "tiene o tenía control sobre",
"c": "Connects an Agent to a Thing over which the Agent has or had some kind of authority.",
"cm": "RiC-R036 ('has or had authority over' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Agent"
],
"rng": [
"Thing"
],
"inv": "isOrWasUnderAuthorityOf",
"chain": {
"rel": "AuthorityRelation",
"dir": "st"
}
},
{
"n": "hasOrHadComponent",
"en": "has or had component",
"fr": "a ou a eu pour composant",
"es": "tiene o tenía como componente",
"c": "Connects an Instantiation to one of its present or past component instantiations.",
"cm": "RiC-R004 ('has or had component' relation)",
"sup": [
"hasOrHadPart",
"isInstantiationAssociatedWithInstantiation"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "isOrWasComponentOf"
},
{
"n": "hasOrHadConstituent",
"en": "has or had constituent",
"fr": "a ou a eu pour constituant",
"es": "tiene o tenía como elemento constitutivo",
"c": "Connects a Record or Record Part to a Record or Record part that is or was a constituent of that Record or Record Part.",
"cm": "RiC-R003 ('has or had constituent' relation)",
"sup": [
"hasOrHadPart",
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isOrWasConstituentOf"
},
{
"n": "hasOrHadController",
"en": "has or had controller",
"fr": "est ou a été contrôlé par",
"es": "tiene o tenía como controlador",
"c": "Inverse of 'is or was controller of' object property.",
"cm": "RiC-R041i ('has or had controller' relation)",
"sup": [
"isOrWasSubordinateTo",
"isOrWasUnderAuthorityOf"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "isOrWasControllerOf",
"chain": {
"rel": "AgentControlRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadCoordinates",
"en": "has or had coordinates",
"fr": "a ou a eu pour coordonnées",
"es": "tiene como coordenadas de lugar",
"c": "Connects a Physical Location to its past or present coordinates in a reference system.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"PhysicalLocation"
],
"rng": [
"Coordinates"
],
"inv": "isOrWasCoordinatesOf"
},
{
"n": "hasOrHadCorporateBodyType",
"en": "has or had corporate body type",
"fr": "a ou a eu pour type de collectivité",
"es": "tiene o tenía como tipo de institucion",
"c": "Connects a Corporate Body to a Corporate Body Type which categorizes or categorized it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"CorporateBody"
],
"rng": [
"CorporateBodyType"
],
"inv": "isOrWasCorporateBodyTypeOf"
},
{
"n": "hasOrHadCorrespondent",
"en": "has or had correspondent",
"fr": "a ou a eu pour correspondant",
"es": "tiene o tenía como correspondiente",
"c": "Connects two Persons that correspond or have corresponded with each other. This relation is symmetric.",
"cm": "RiC-R052 ('has or had correspondent' relation)",
"sup": [
"knows"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "CorrespondenceRelation",
"dir": "sym"
}
},
{
"n": "hasOrHadDemographicGroup",
"en": "has or had demographic group",
"fr": "a ou a eu pour groupe démographique",
"es": "tiene o tenía como grupo demográfico",
"c": "Connects a Person or a Group to a Demographic Group to which it belongs or belonged.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Group",
"Person"
],
"rng": [
"DemographicGroup"
],
"inv": "isOrWasDemographicGroupOf"
},
{
"n": "hasOrHadDerivedInstantiation",
"en": "has or had derived instantiation",
"fr": "a ou a eu pour instanciation dérivée",
"es": "tiene o tenía como instanciación derivada",
"c": "Connects an instantiation to an instantiation that is derived from it, whether it exists or has been lost or destroyed.",
"cm": "RiC-R014 ('has or had derived instantiation' relation)",
"sup": [
"isInstantiationAssociatedWithInstantiation",
"precedesInTime"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "isOrWasDerivedFromInstantiation",
"chain": {
"rel": "DerivationRelation",
"dir": "st"
}
},
{
"n": "hasOrHadDigitalInstantiation",
"en": "has or had digital instantiation",
"fr": "a ou a eu pour instanciation numérique",
"es": "tiene o tenía como instanciación digital",
"c": "Connects a record resource to one of its digital instantiations, whether it exists or has been lost or destroyed.",
"cm": "",
"sup": [
"hasOrHadInstantiation"
],
"dom": [
"RecordResource"
],
"rng": [
"Instantiation"
],
"inv": "isOrWasDigitalInstantiationOf"
},
{
"n": "hasOrHadEmployer",
"en": "has or had employer",
"fr": "a ou a eu pour employeur",
"es": "tiene o tenía como empleador",
"c": "Inverse of 'is or was employer of' object property.",
"cm": "",
"sup": [
"hasOrHadController"
],
"dom": [
"Person"
],
"rng": [
"CorporateBody",
"Person"
],
"inv": "isOrWasEmployerOf"
},
{
"n": "hasOrHadHolder",
"en": "has or had holder",
"fr": "est ou a été détenu par",
"es": "tiene o tenía como conservador a",
"c": "Inverse of 'is or was holder of' object property.",
"cm": "RiC-R039i ('has or had holder' relation)",
"sup": [
"hasOrHadManager"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isOrWasHolderOf",
"chain": {
"rel": "RecordResourceHoldingRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadIdentifier",
"en": "has or had identifier",
"fr": "a ou a eu pour identifiant",
"es": "tiene o tenía como identificador",
"c": "Connects a Thing to one of its past or present Identifiers.",
"cm": "",
"sup": [
"hasOrHadAppellation"
],
"dom": [
"Thing"
],
"rng": [
"Identifier"
],
"inv": "isOrWasIdentifierOf"
},
{
"n": "hasOrHadInstantiation",
"en": "has or had instantiation",
"fr": "a ou a eu pour instanciation",
"es": "tiene o tenía como instanciación",
"c": "Connects a Record Resource to an Instantiation, which either may exist or may have been lost or destroyed.",
"cm": "RiC-R025 ('has or had instantiation' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordResource"
],
"rng": [
"Instantiation"
],
"inv": "isOrWasInstantiationOf",
"chain": {
"rel": "RecordResourceToInstantiationRelation",
"dir": "st"
}
},
{
"n": "hasOrHadIntellectualPropertyRightsHolder",
"en": "has or had intellectual property rights holder",
"fr": "a ou a eu comme détenteur des droits de propriété intellectuelle",
"es": "tiene o tenía como titular de derechos de propiedad intelectual a",
"c": "Inverse of 'is or was holder of intellectual property rights of' object property.",
"cm": "RiC-R040i ('has or had intellectual property rights holder ' relation)",
"sup": [
"isOrWasUnderAuthorityOf"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Group",
"Person",
"Position"
],
"inv": "isOrWasHolderOfIntellectualPropertyRightsOf",
"chain": {
"rel": "IntellectualPropertyRightsRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadJurisdiction",
"en": "has or had jurisdiction",
"fr": "a ou a eu pour ressort",
"es": "tiene o tenía como jurisdicción",
"c": "Inverse of 'is or was jurisdiction of' object property.",
"cm": "RiC-R076i ('has or had jurisdiction' relation)",
"sup": [
"isAgentAssociatedWithPlace"
],
"dom": [
"Agent"
],
"rng": [
"Place"
],
"inv": "isOrWasJurisdictionOf"
},
{
"n": "hasOrHadLanguage",
"en": "has or had language",
"fr": "a ou a eu pour langue",
"es": "tiene o tenía como lengua",
"c": "Connects an Agent, Record or Record Part to a Language that uses or used it.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Agent",
"Record",
"RecordPart"
],
"rng": [
"Language"
],
"inv": "isOrWasLanguageOf"
},
{
"n": "hasOrHadLeader",
"en": "has or had leader",
"fr": "a ou a eu pour dirigeant",
"es": "tiene o tenía como líder a",
"c": "Inverse of 'is or was leader of' object property.",
"cm": "RiC-R042i ('has or had leader' relation)",
"sup": [
"hasOrHadController"
],
"dom": [
"Group"
],
"rng": [
"Person"
],
"inv": "isOrWasLeaderOf",
"chain": {
"rel": "LeadershipRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadLegalStatus",
"en": "has or had legal status",
"fr": "a ou a eu pour statut légal",
"es": "tiene o tenía como status jurídico",
"c": "Connects an Agent or Record Resource to a Legal Status which categorized or categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Agent",
"Record",
"RecordPart"
],
"rng": [
"LegalStatus"
],
"inv": "isOrWasLegalStatusOf"
},
{
"n": "hasOrHadLocation",
"en": "has or had location",
"fr": "a ou a eu pour localisation",
"es": "tiene o tenía como localización",
"c": "Inverse of 'is or was location of' object property.",
"cm": "RiC-R075i ('has or had location' relation)",
"sup": [
"isAssociatedWithPlace"
],
"dom": [
"Thing"
],
"rng": [
"Place"
],
"inv": "isOrWasLocationOf"
},
{
"n": "hasOrHadMainSubject",
"en": "has or had main subject",
"fr": "a ou a eu pour sujet principal",
"es": "tiene o tenía como matería principal",
"c": "Connects a Record Resource to a Thing that is or was its main subject.",
"cm": "RiC-R020 ('has or had main subject' relation)",
"sup": [
"hasOrHadSubject"
],
"dom": [
"RecordResource"
],
"rng": [
"Thing"
],
"inv": "isOrWasMainSubjectOf"
},
{
"n": "hasOrHadManager",
"en": "has or had manager",
"fr": "a ou a eu pour gestionnaire",
"es": "tiene o tenía como gestor a",
"c": "Inverse of 'is or was manager of' object property.",
"cm": "RiC-R038i ('is or was managed by' relation)",
"sup": [
"isOrWasUnderAuthorityOf"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isOrWasManagerOf",
"chain": {
"rel": "ManagementRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadMandateType",
"en": "has or had mandate type",
"fr": "a ou a eu pour type de mandat",
"es": "tiene o tenía como tipo de norma",
"c": "Connects a Mandate to a Mandate Type that categorized or categorizes it.",
"cm": "",
"sup": [
"hasOrHadRuleType"
],
"dom": [
"Mandate"
],
"rng": [
"MandateType"
],
"inv": "isOrWasMandateTypeOf"
},
{
"n": "hasOrHadMember",
"en": "has or had member",
"fr": "a ou a eu pour membre",
"es": "tiene o tenía como miembro a",
"c": "Connects a Group to a Person that is or was a member of that Group.",
"cm": "RiC-R055 ('has or had member' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Group"
],
"rng": [
"Person"
],
"inv": "isOrWasMemberOf",
"chain": {
"rel": "MembershipRelation",
"dir": "st"
}
},
{
"n": "hasOrHadMostMembersWithAccumulationDate",
"en": "has or had most members with accumulation date",
"fr": "inclut ou a inclus des membres dont la plupart ont pour date d'accumulation",
"es": "incluye o incluía miembros, la mayoría de los cuales con fecha de acumulación",
"c": "Inverse of 'is or was accumulation date of most members of' object property.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithAccumulationDate"
],
"dom": [
"RecordSet"
],
"rng": [
"Date"
],
"inv": "isOrWasAccumulationDateOfMostMembersOf"
},
{
"n": "hasOrHadMostMembersWithCreationDate",
"en": "has or had most members with creation date",
"fr": "inclut ou a inclus des membres dont la plupart ont pour date de création",
"es": "incluye o incluía miembros, la mayoría de los cuales con fecha de creación",
"c": "Inverse of 'is or was creation date of most members of' object property.",
"cm": "RiC-R083i ('has or had most members with creation date' relation)",
"sup": [
"hasOrHadSomeMembersWithCreationDate"
],
"dom": [
"RecordSet"
],
"rng": [
"Date"
],
"inv": "isOrWasCreationDateOfMostMembersOf"
},
{
"n": "hasOrHadName",
"en": "has or had name",
"fr": "a ou a eu pour nom",
"es": "tiene o tenía como nombre",
"c": "Connects a Thing to one of its past or present Names.",
"cm": "",
"sup": [
"hasOrHadAppellation"
],
"dom": [
"Thing"
],
"rng": [
"Name"
],
"inv": "isOrWasNameOf"
},
{
"n": "hasOrHadOccupationOfType",
"en": "has or had occupation of type",
"fr": "a ou a eu pour type d’occupation",
"es": "tiene o tenía como tipo de ocupación",
"c": "Connects a Person to an Occupation Type that categorized or categorizes his/her occupation (profession, trade or craft).",
"cm": "",
"sup": [
"hasOrHadDemographicGroup"
],
"dom": [
"Person"
],
"rng": [
"OccupationType"
],
"inv": "isOrWasOccupationTypeOf"
},
{
"n": "hasOrHadOwner",
"en": "has or had owner",
"fr": "a ou a eu pour propriétaire",
"es": "tiene o tenía como poseedor a",
"c": "Inverse of 'is or was owner of' object property.",
"cm": "RiC-R037i ('has or had owner' relation)",
"sup": [
"isOrWasUnderAuthorityOf"
],
"dom": [
"Thing"
],
"rng": [
"Group",
"Person",
"Position"
],
"inv": "isOrWasOwnerOf",
"chain": {
"rel": "OwnershipRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadPart",
"en": "has or had part",
"fr": "a ou a eu pour partie",
"es": "tiene o tenía como parte",
"c": "Connects a Thing to a constitutive or component part of that Thing.",
"cm": "RiC-R002 ('has or had part' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "isOrWasPartOf",
"chain": {
"rel": "WholePartRelation",
"dir": "st"
}
},
{
"n": "hasOrHadParticipant",
"en": "has or had participant",
"fr": "a ou a eu pour participant",
"es": "tiene o tenía como participante",
"c": "Connects an Event to a Thing that is or was actively or passively involved in it.",
"cm": "RiC-R058 ('has or had participant' relation)",
"sup": [
"isEventAssociatedWith"
],
"dom": [
"Event"
],
"rng": [
"Thing"
],
"inv": "isOrWasParticipantIn"
},
{
"n": "hasOrHadPhysicalLocation",
"en": "has or had physical location",
"fr": "a ou a eu pour localisation physique",
"es": "tiene o tenía como localización física",
"c": "Connects a Place to one of its past or present Physical Location.",
"cm": "",
"sup": [
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"PhysicalLocation"
],
"inv": "isOrWasPhysicalLocationOf"
},
{
"n": "hasOrHadPlaceName",
"en": "has or had place name",
"fr": "a ou a eu pour nom de lieu",
"es": "tiene o tenía como nombre de lugar",
"c": "Connects a Place to one of its past or present names.",
"cm": "",
"sup": [
"hasOrHadName"
],
"dom": [
"Place"
],
"rng": [
"PlaceName"
],
"inv": "isOrWasPlaceNameOf"
},
{
"n": "hasOrHadPlaceType",
"en": "has or had place type",
"fr": "a ou a eu pour type de lieu",
"es": "tiene o tenía como tipo de lugar",
"c": "Connects a Place to a Place Type that categorized or categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Place"
],
"rng": [
"PlaceType"
],
"inv": "isOrWasPlaceTypeOf"
},
{
"n": "hasOrHadPosition",
"en": "has or had position",
"fr": "occupe ou a occupé le poste",
"es": "tiene o tenía como puesto",
"c": "Inverse of 'exists or existed in' object property.",
"cm": "RiC-R056i ('has or had position' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Group"
],
"rng": [
"Position"
],
"inv": "existsOrExistedIn",
"chain": {
"rel": "PositionToGroupRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadRuleType",
"en": "has or had rule type",
"fr": "a ou a eu pour type de règle",
"es": "tiene o tenía como tipo de regla",
"c": "Connects a Rule to a Rule Type that categorized or categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Rule"
],
"rng": [
"RuleType"
],
"inv": "isOrWasRuleTypeOf"
},
{
"n": "hasOrHadSomeMembersWhoseContentMainlyRepresents",
"en": "has or had some members whose content mainly represents",
"fr": "inclut ou a inclus des membres dont le contenu représente principalement",
"es": "incluye o incluía algunos miembros cuyo contenido representa principalmente",
"c": "Connects a Record Set and a Thing that is the main element represented by the content of some of the members of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWhoseContentRepresents",
"hasOrHadSomeMembersWithMainSubject"
],
"dom": [
"RecordSet"
],
"rng": [
"Thing"
],
"inv": "isOrWasMainThingRepresentedByContentOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWhoseContentRepresents",
"en": "has or had some members whose content represents",
"fr": "inclut ou a inclus des membres dont le contenu représente",
"es": "incluye o incluía algunos miembros cuyo contenido representa",
"c": "Connects a Record Set and a Thing that is represented by the content of some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithSubject"
],
"dom": [
"RecordSet"
],
"rng": [
"Thing"
],
"inv": "isOrWasRepresentedByContentOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithAccumulationDate",
"en": "has or had some members with accumulation date",
"fr": "inclut ou a inclus des membres ayant pour date d'accumulation",
"es": "incluye o incluía algunos miembros con fecha de acumulación",
"c": "Inverse of 'is or was accumulation date of some members of' object property.",
"cm": "",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"RecordSet"
],
"rng": [
"Date"
],
"inv": "isOrWasAccumulationDateOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithContentType",
"en": "has or had some members with content type",
"fr": "inclut ou a inclus des membres ayant pour type de contenu",
"es": "incluye o incluía algunos miembros con tipo de contenido",
"c": "Connects a Record Set and a Content Type that categorizes some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"ContentType"
],
"inv": "isOrWasContentTypeOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithCreationDate",
"en": "has or had some members with creation date",
"fr": "inclut ou a inclus des membres ayant pour date de création",
"es": "incluye o incluía algunos miembros con fecha de creación",
"c": "Inverse of 'is or was creation date of some members of' object property.",
"cm": "RiC-R082i ('has or had some members with creation date' relation)",
"sup": [
"hasBeginningDate"
],
"dom": [
"RecordSet"
],
"rng": [
"Date"
],
"inv": "isOrWasCreationDateOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithDocumentaryFormType",
"en": "has or had some members with documentary form type",
"fr": "inclut ou a inclus des membres ayant pour type de document",
"es": "incluye o incluía algunos miembros con tipo documental",
"c": "Connects a Record Set and a Documentary Form Type that categorizes some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"DocumentaryFormType"
],
"inv": "isOrWasDocumentaryFormTypeOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithLanguage",
"en": "has or had some members with language",
"fr": "inclut ou a inclus des membres ayant pour langue",
"es": "incluye o incluía algunos miembros con lengua",
"c": "Connects a Record Set and a Language used by some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordSet"
],
"rng": [
"Language"
],
"inv": "isOrWasLanguageOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithLegalStatus",
"en": "has or had some members with legal status",
"fr": "inclut ou a inclus des membres ayant pour statut légal",
"es": "incluye o incluía algunos miembros con status jurídico",
"c": "Connects a Record Set and a Legal Status that categorizes some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"LegalStatus"
],
"inv": "isOrWasLegalStatusOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithMainSubject",
"en": "has or had some members with main subject",
"fr": "inclut ou a inclus des membres ayant pour sujet principal",
"es": "incluye o incluía algunos miembros con matería principal",
"c": "Connects a Record Set and a Thing that is the main subject of some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithSubject"
],
"dom": [
"RecordSet"
],
"rng": [
"Thing"
],
"inv": "isOrWasMainSubjectOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithRecordState",
"en": "has or had some members with record state",
"fr": "inclut ou a inclus des membres ayant pour état",
"es": "incluye o incluía algunos miembros con estado de documento",
"c": "Connects a Record Set and a Record State that categorizes some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"hasOrHadSomeMembersWithType"
],
"dom": [
"RecordSet"
],
"rng": [
"RecordState"
],
"inv": "isOrWasRecordStateOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithSubject",
"en": "has or had some members with subject",
"fr": "inclut ou a inclus des membres ayant pour sujet",
"es": "incluye o incluía algunos miembros con matería",
"c": "Connects a Record Set and a Thing that is the subject of some of the Records or Record Parts that are or were included in the Record Set.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordSet"
],
"rng": [
"Thing"
],
"inv": "isOrWasSubjectOfSomeMembersOf"
},
{
"n": "hasOrHadSomeMembersWithType",
"en": "has or had some members with type",
"fr": "inclut ou a inclus des membres ayant pour type",
"es": "incluye o incluía algunos miembros con tipo",
"c": "Connects a Record Set and a Type to which some of the Records or Record Parts that are or were included in the Record Set belong.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordSet"
],
"rng": [
"Type"
],
"inv": "isOrWasTypeOfSomeMembersOf"
},
{
"n": "hasOrHadSpouse",
"en": "has or had spouse",
"fr": "a ou a eu pour conjoint",
"es": "tiene o tenía como cónyuge a",
"c": "Connects two Persons who are or were married. This relation is symmetric.",
"cm": "RiC-R049 ('has or had spouse' relation)",
"sup": [
"hasFamilyAssociationWith"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "SpouseRelation",
"dir": "sym"
}
},
{
"n": "hasOrHadStudent",
"en": "has or had student",
"fr": "a ou a eu pour étudiant",
"es": "tiene o tenía como estudiante a",
"c": "Inverse of 'has or had teacher' object property.",
"cm": "RiC-R053i ('has or had student' relation)",
"sup": [
"knows"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "hasOrHadTeacher",
"chain": {
"rel": "TeachingRelation",
"dir": "st"
}
},
{
"n": "hasOrHadSubdivision",
"en": "has or had subdivision",
"fr": "a ou a eu pour subdivision",
"es": "tiene o tenía como subdivisión",
"c": "Connects a Group to one of its present or past subdivisions.",
"cm": "RiC-R005 ('has or had subdivision' relation)",
"sup": [
"hasOrHadPart",
"hasOrHadSubordinate"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "isOrWasSubdivisionOf",
"chain": {
"rel": "GroupSubdivisionRelation",
"dir": "st"
}
},
{
"n": "hasOrHadSubevent",
"en": "has or had subevent",
"fr": "est ou a été constitué de l’événement",
"es": "tiene o tenía como parte de evento",
"c": "Connects an Event to one of a series of Events that constitute the original, broader, past or ongoing Event.",
"cm": "RiC-R006 ('has or had subevent' relation)",
"sup": [
"hasOrHadPart",
"isAssociatedWithEvent",
"isEventAssociatedWith"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "isOrWasSubeventOf"
},
{
"n": "hasOrHadSubject",
"en": "has or had subject",
"fr": "a ou a eu pour sujet",
"es": "tiene o tenía como materia",
"c": "Connects a Record Resource to a Thing that is or was its subject.",
"cm": "RiC-R019 ('has or had subject' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordResource"
],
"rng": [
"Thing"
],
"inv": "isOrWasSubjectOf"
},
{
"n": "hasOrHadSubordinate",
"en": "has or had subordinate",
"fr": "a ou a eu pour subalterne",
"es": "tiene o tenía como subordinado o subordinada a",
"c": "Connects an Agent to an Agent that is hierarchically inferior.",
"cm": "RiC-R045 ('has or had subordinate ' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "isOrWasSubordinateTo",
"chain": {
"rel": "AgentHierarchicalRelation",
"dir": "st"
}
},
{
"n": "hasOrHadTeacher",
"en": "has or had teacher",
"fr": "a ou a eu pour enseignant",
"es": "tiene o tenía como profesor(a) a",
"c": "Connects a Person to another Person who is or was their teacher.",
"cm": "RiC-R053 ('has or had teacher' relation)",
"sup": [
"knows"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "hasOrHadStudent",
"chain": {
"rel": "TeachingRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadTitle",
"en": "has or had title",
"fr": "a ou a eu pour intitulé",
"es": "tiene o tenía como título",
"c": "Connects a Record Resource, Instantiation or Rule to a title that is or was used for designating it.",
"cm": "",
"sup": [
"hasOrHadName"
],
"dom": [
"Instantiation",
"RecordResource",
"Rule"
],
"rng": [
"Title"
],
"inv": "isOrWasTitleOf"
},
{
"n": "hasOrHadType",
"en": "has or had type",
"fr": "a ou a eu pour type",
"es": "tiene o tenía como tipo",
"c": "Connects a Thing to a Type that categorizes or categorized it.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Type"
],
"inv": "isOrWasTypeOf",
"chain": {
"rel": "TypeRelation",
"dir": "ts"
}
},
{
"n": "hasOrHadWorkRelationWith",
"en": "has or had work relation with",
"fr": "a ou a eu une relation professionnelle avec",
"es": "tiene o tenía relación profesional con",
"c": "Connects two Agents that have or had some type of work relation in the course of their activities. This relation is symmetric.",
"cm": "RiC-R046 ('has or had work relation with' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "WorkRelation",
"dir": "sym"
}
},
{
"n": "hasOrganicOrFunctionalProvenance",
"en": "has organic or functional provenance",
"fr": "a pour provenance organique ou fonctionnelle",
"es": "tiene como procedencia orgánica o funcional",
"c": "Connects a Record Resource or an Instantiation to an Agent that creates or accumulates it, receives it, or sends it, or to an Activity that generates it.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Activity",
"Agent"
],
"inv": "isOrganicOrFunctionalProvenanceOf",
"chain": {
"rel": "OrganicOrFunctionalProvenanceRelation",
"dir": "st"
}
},
{
"n": "hasOrganicProvenance",
"en": "has organic provenance",
"fr": "a pour provenance organique",
"es": "tiene como procedencia orgánica",
"c": "Connects a Record Resource or an Instantiation to an Agent that creates or accumulates the Record Resource, receives it, or sends it.",
"cm": "RiC-R026 ('has provenance' relation)",
"sup": [
"hasOrganicOrFunctionalProvenance"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isOrganicProvenanceOf",
"chain": {
"rel": "OrganicProvenanceRelation",
"dir": "st"
}
},
{
"n": "hasOrganicProvenanceDate",
"en": "has organic provenance date",
"fr": "a pour date de provenance organique",
"es": "tiene como fecha de procedencia orgánica",
"c": "Inverse of 'is date associated with organic provenance of' object property.",
"cm": "",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Date"
],
"inv": "isOrganicProvenanceDateOf",
"chain": {
"rel": "OrganicProvenanceRelation",
"dir": "sd"
}
},
{
"n": "hasOriginal",
"en": "has original",
"fr": "a pour original",
"es": "tiene como original",
"c": "Inverse of 'is original of' object property.",
"cm": "RiC-R010i ('is original of' relation)",
"sup": [
"followsInTime",
"hasGeneticLinkToRecordResource"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isOriginalOf"
},
{
"n": "hasPartTransitive",
"en": "has part transitive",
"fr": "a pour partie transitif",
"es": "tiene como parte transitivo",
"c": "Connects a Thing to a Thing that is, directly or indirectly, a constitutive or component part of that Thing. This is a transitive relation.",
"cm": "",
"sup": [
"hasOrHadPart"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "isPartOfTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "hasProductionTechniqueType",
"en": "has production technique type",
"fr": "a pour type de technique de production",
"es": "tiene como técnica de producción",
"c": "Connects an Instantiation to a Production Technique Type that categorizes its production technique.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Instantiation"
],
"rng": [
"ProductionTechniqueType"
],
"inv": "isProductionTechniqueTypeOf"
},
{
"n": "hasProxy",
"en": "has proxy",
"fr": "a pour proxy",
"es": "tiene como proxy",
"c": "Inverse of 'proxy for' object property.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordResource"
],
"rng": [
"Proxy"
],
"inv": "proxyFor"
},
{
"n": "hasPublicationDate",
"en": "has publication date",
"fr": "a pour date de publication",
"es": "tiene como fecha de publicación",
"c": "Inverse of 'is publication date of' object property.",
"cm": "",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"RecordResource"
],
"rng": [
"Date"
],
"inv": "isPublicationDateOf"
},
{
"n": "hasPublisher",
"en": "has publisher",
"fr": "a pour éditeur",
"es": "tiene como editor(a) a",
"c": "Connects a Record resource to an Agent who published it.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isPublisherOf"
},
{
"n": "hasReceiver",
"en": "has receiver",
"fr": "est reçu par",
"es": "tiene como receptor(a) a",
"c": "Connects a Record Resource or an Instantiation to the Agent that receives it in the course of the Agent's activities.",
"cm": "RiC-R029 ('has receiver' relation)",
"sup": [
"hasAccumulator"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isReceiverOf"
},
{
"n": "hasRecordSetType",
"en": "has record set type",
"fr": "a pour type d’ensemble d’objets informationnels",
"es": "tiene como tipo de agrupación documental",
"c": "Connects a Record Set to a Record Set Type that categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"RecordSet"
],
"rng": [
"RecordSetType"
],
"inv": "isRecordSetTypeOf"
},
{
"n": "hasRecordState",
"en": "has record state",
"fr": "a pour état",
"es": "tiene como estado de documento",
"c": "Connects a Record or Record Part to a Record State that categorizes its state.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"RecordState"
],
"inv": "isRecordStateOf"
},
{
"n": "hasReply",
"en": "has reply",
"fr": "a pour réponse",
"es": "tiene como contestación",
"c": "Connects a Record Resource to a reply, usually in the form of correspondence.",
"cm": "RiC-R013 ('has reply' relation)",
"sup": [
"isRecordResourceAssociatedWithRecordResource",
"precedesInTime"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"inv": "isReplyTo"
},
{
"n": "hasRepresentationType",
"en": "has representation type",
"fr": "a pour type de représentation",
"es": "tiene como tipo de grabación",
"c": "Connects an Instantiation to a Representation Type that categorizes its representation type.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Instantiation"
],
"rng": [
"RepresentationType"
],
"inv": "isRepresentationTypeOf"
},
{
"n": "hasSender",
"en": "has sender",
"fr": "a pour expéditeur",
"es": "tiene como remitente a",
"c": "Connects a Record Resource or an Instantiation to the Agent that sends it",
"cm": "RiC-R031 ('has sender' relation)",
"sup": [
"hasOrganicProvenance"
],
"dom": [
"Instantiation",
"RecordResource"
],
"rng": [
"Agent"
],
"inv": "isSenderOf"
},
{
"n": "hasSibling",
"en": "has sibling",
"fr": "a pour frère ou sœur",
"es": "tiene como hermano o hermana a",
"c": "Connects two Persons who are siblings. This relation is symmetric.",
"cm": "RiC-R048 ('has sibling' relation)",
"sup": [
"hasFamilyAssociationWith"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "SiblingRelation",
"dir": "sym"
}
},
{
"n": "hasSubdivisionTransitive",
"en": "has subdivision transitive",
"fr": "a pour subdivision transitif",
"es": "tiene como subdivisión transitivo",
"c": "Connects a Group to another Group that is one of its direct or indirect subdivisions. This is a transitive relation.",
"cm": "",
"sup": [
"hasOrHadSubdivision",
"hasPartTransitive",
"hasSubordinateTransitive"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "isSubdivisionOfTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "hasSubeventTransitive",
"en": "has subevent transitive",
"fr": "est constitué de l’événement transitif",
"es": "tiene como parte de evento transitivo",
"c": "Connects an ongoing Event to one of a series of Events that directly or indirectly constitute that broader, ongoing Event. This is a transitive relation.",
"cm": "",
"sup": [
"hasOrHadSubevent",
"hasPartTransitive"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "isSubeventOfTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "hasSubordinateTransitive",
"en": "has subordinate transitive",
"fr": "a pour subalterne transitif",
"es": "tiene como subordinado o subordinada a transitivo",
"c": "Connects an Agent to an Agent that is directly or indirectly hierarchically inferior. This is a transitive relation.",
"cm": "",
"sup": [
"hasOrHadSubordinate"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "isSubordinateToTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "hasSuccessor",
"en": "has successor",
"fr": "a pour successeur",
"es": "tiene como sucesor(a) a",
"c": "Connects an Agent to another Agent that succeeds it chronologically.",
"cm": "RIC-R016 ('has successor' relation)",
"sup": [
"isAgentAssociatedWithAgent",
"precedesInTime"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "isSuccessorOf",
"chain": {
"rel": "AgentTemporalRelation",
"dir": "st"
}
},
{
"n": "hasTitleType",
"en": "has title type",
"fr": "a pour type de titre",
"es": "tiene como tipo de título",
"c": "Connects a Title and a Title Type that categorizes it.",
"cm": "",
"sup": [
"hasOrHadType"
],
"dom": [
"Title"
],
"rng": [
"TitleType"
],
"inv": "isTitleTypeOf"
},
{
"n": "hasUnitOfMeasurement",
"en": "has unit of measurement",
"fr": "a pour unité de mesure",
"es": "tiene como unidad de medida",
"c": "Connects an Extent to a Unit Of Measurement",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Extent"
],
"rng": [
"UnitOfMeasurement"
],
"inv": "isUnitOfMeasurementOf"
},
{
"n": "hasWithin",
"en": "has within",
"fr": "contient",
"es": "tiene dentro",
"c": "Inverse of 'is within' object property.",
"cm": "RiC-R085i ('has within' relation)",
"sup": [
"hasOrHadPart",
"isAssociatedWithDate",
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Date"
],
"inv": "isWithin"
},
{
"n": "included",
"en": "included",
"fr": "a inclus",
"es": "incluía",
"c": "Connects a Record Set to a Record or Record Set which it included in the past.",
"cm": "",
"sup": [
"hadPart",
"includesOrIncluded"
],
"dom": [
"RecordSet"
],
"rng": [
"Record",
"RecordSet"
],
"inv": "wasIncludedIn"
},
{
"n": "includesOrIncluded",
"en": "includes or included",
"fr": "inclut ou a inclus",
"es": "incluye o incluía",
"c": "Connects a Record Set to a Record or Record Set it aggregates, or aggregated in the past.",
"cm": "RiC-R024 ('includes or included' relation)",
"sup": [
"hasOrHadPart",
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"RecordSet"
],
"rng": [
"Record",
"RecordSet"
],
"inv": "isOrWasIncludedIn"
},
{
"n": "includesProxy",
"en": "includes proxy",
"fr": "inclut le proxy",
"es": "incluye el proxy",
"c": "Inverse of 'proxy is included in' object property.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"RecordSet"
],
"rng": [
"Proxy"
],
"inv": "proxyIsIncludedIn"
},
{
"n": "includesTransitive",
"en": "includes transitive",
"fr": "inclut transitif",
"es": "incluye transitivo",
"c": "Connects a Record Set to a Record or Record Set which it includes directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"hasPartTransitive",
"includesOrIncluded"
],
"dom": [
"RecordSet"
],
"rng": [
"Record",
"RecordSet"
],
"inv": "isIncludedInTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "intersects",
"en": "intersects",
"fr": "intersecte",
"es": "cruza",
"c": "Connects two Dates that overlap. This relation is symmetric.",
"cm": "RiC-R086 ('intersects' relation)",
"sup": [
"isAssociatedWithDate",
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Date"
],
"chr": [
"SymmetricProperty"
]
},
{
"n": "isAccumulationDateOf",
"en": "is accumulation date of",
"fr": "est la date d'accumulation de",
"es": "es fecha de acumulación de",
"c": "Connects a Date to a Record Resource or Instantiation that was or will be accumulated at this Date.",
"cm": "",
"sup": [
"isOrganicProvenanceDateOf"
],
"dom": [
"Date"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasAccumulationDate",
"chain": {
"rel": "AccumulationRelation",
"dir": "ds"
}
},
{
"n": "isAccumulatorOf",
"en": "is accumulator of",
"fr": "accumule",
"es": "es acumulador(a) de",
"c": "Inverse of 'has accumulator' object property.",
"cm": "RiC-R028i ('is accumulator of' relation)",
"sup": [
"isOrganicProvenanceOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasAccumulator",
"chain": {
"rel": "AccumulationRelation",
"dir": "ts"
}
},
{
"n": "isActivityTypeOf",
"en": "is activity type of",
"fr": "est le type d’activité de",
"es": "es tipo de actividad de",
"c": "Connects an Activity Type to an Activity that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"ActivityType"
],
"rng": [
"Activity"
],
"inv": "hasActivityType"
},
{
"n": "isAddresseeOf",
"en": "is addressee of",
"fr": "est le destinataire de",
"es": "es destino de",
"c": "Inverse of 'has addressee' object property.",
"cm": "RiC-032i ('is addressee of' relation)",
"sup": [
"isOrganicProvenanceOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasAddressee"
},
{
"n": "isAgentAssociatedWithAgent",
"en": "is agent associated with agent",
"fr": "est un agent associé à l’agent",
"es": "agente está asociado con agente",
"c": "Connects two Agents. This object property is symmetric.",
"cm": "RiC-R044 ('is agent associated with agent' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "AgentToAgentRelation",
"dir": "sym"
}
},
{
"n": "isAgentAssociatedWithPlace",
"en": "is agent associated with place",
"fr": "est un agent associé au lieu",
"es": "agente está asociado con lugar",
"c": "Inverse of 'is place associated with agent' object property.",
"cm": "",
"sup": [
"isAssociatedWithPlace"
],
"dom": [
"Agent"
],
"rng": [
"Place"
],
"inv": "isPlaceAssociatedWithAgent"
},
{
"n": "isAssociatedWithDate",
"en": "is associated with date",
"fr": "est associé à la date",
"es": "está asociado con fecha",
"c": "Inverse of 'is date associated with' object property.",
"cm": "RiC-R068i ('is associated with date' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Date"
],
"inv": "isDateAssociatedWith"
},
{
"n": "isAssociatedWithEvent",
"en": "is associated with event",
"fr": "est associé à l’événement",
"es": "está asociado con evento",
"c": "Inverse of 'is event associated with' object property.",
"cm": "RiC-R057i ('is associated with event' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Event"
],
"inv": "isEventAssociatedWith",
"chain": {
"rel": "EventRelation",
"dir": "ts"
}
},
{
"n": "isAssociatedWithPlace",
"en": "is associated with place",
"fr": "est associé au lieu",
"es": "está asociado con lugar",
"c": "Inverse of 'is place associated with' object property.",
"cm": "RiC-R074i ('is associated with place' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Place"
],
"inv": "isPlaceAssociatedWith",
"chain": {
"rel": "PlaceRelation",
"dir": "ts"
}
},
{
"n": "isAssociatedWithRule",
"en": "is associated with rule",
"fr": "est associé à la règle",
"es": "está asociado con regla",
"c": "Inverse of 'is rule associated with' object property.",
"cm": "RiC-R062i ('is associated with rule' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Rule"
],
"inv": "isRuleAssociatedWith",
"chain": {
"rel": "RuleRelation",
"dir": "ts"
}
},
{
"n": "isAuthorOf",
"en": "is author of",
"fr": "est le responsable intellectuel de",
"es": "es autor(a) de",
"c": "Inverse of 'has author' object property.",
"cm": "RiC-R079i ('is author of' relation)",
"sup": [
"isCreatorOf"
],
"dom": [
"Group",
"Person",
"Position"
],
"rng": [
"Record"
],
"inv": "hasAuthor",
"chain": {
"rel": "AuthorshipRelation",
"dir": "ts"
}
},
{
"n": "isAuthorizingAgentInMandateRelation",
"en": "is authorizing agent in mandate relation",
"fr": "est l’agent donnant l’autorisation dans la relation impliquant un mandat",
"es": "es el agente autorizador en la relación normativa",
"c": "Connects an Agent that assigns the Mandate, to a Mandate Relation.",
"cm": "",
"sup": [
"thingIsContextOfRelation"
],
"dom": [
"Agent"
],
"rng": [
"MandateRelation"
],
"inv": "authorizingAgent"
},
{
"n": "isBeginningDateOf",
"en": "is beginning date of",
"fr": "est la date de début de",
"es": "es fecha de inicio de",
"c": "Connects a Date to a Thing that came into existence on that Date.",
"cm": "RiC-R069 ('is beginning date of' relation)",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Thing"
],
"inv": "hasBeginningDate"
},
{
"n": "isBirthDateOf",
"en": "is birth date of",
"fr": "est la date de naissance de",
"es": "es fecha de nacimiento de",
"c": "Connects a Date to a Person that was born on that Date.",
"cm": "RiC-R070 ('is birth date of' relation)",
"sup": [
"isBeginningDateOf"
],
"dom": [
"Date"
],
"rng": [
"Person"
],
"inv": "hasBirthDate"
},
{
"n": "isBirthPlaceOf",
"en": "is birth place of",
"fr": "est le lieu de naissance de",
"es": "es lugar de nacimiento de",
"c": "Connects a Place to a Person who was born in that Place.",
"cm": "",
"sup": [
"isPlaceAssociatedWithAgent"
],
"dom": [
"Place"
],
"rng": [
"Person"
],
"inv": "hasBirthPlace"
},
{
"n": "isCarrierTypeOf",
"en": "is carrier type of",
"fr": "est le type de support de",
"es": "es tipo de soporte de",
"c": "Connects a Carrier Type to an Instantiation whose carrier it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"CarrierType"
],
"rng": [
"Instantiation"
],
"inv": "hasCarrierType"
},
{
"n": "isChildOf",
"en": "is child of",
"fr": "est l’enfant de",
"es": "es hijo o hija de",
"c": "Inverse of 'has child' object property.",
"cm": "RiC-R018i ('is child of' relation)",
"sup": [
"hasAncestor"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "hasChild",
"chain": {
"rel": "ChildRelation",
"dir": "ts"
}
},
{
"n": "isCollectorOf",
"en": "is collector of",
"fr": "collecte",
"es": "es coleccionista de",
"c": "Inverse of 'has collector' object property.",
"cm": "RiC-R030i ('is collector of' relation)",
"sup": [
"isAccumulatorOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasCollector"
},
{
"n": "isComponentOfTransitive",
"en": "is component of transitive",
"fr": "est un composant de transitif",
"es": "es componente de transitivo",
"c": "Connects an Instantiation to another Instantiation of which it is, directly or indirectly, a component. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasComponentOf",
"isPartOfTransitive"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "hasComponentTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isConstituentOfProxy",
"en": "is constituent of proxy",
"fr": "est le constituant du proxy",
"es": "es elemento constitutivo del proxy",
"c": "Connects a Record or Record Part to a Proxy of a Record or Record Part of which it is a constituent, directly or indirectly.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Proxy"
],
"inv": "proxyHasConstituent"
},
{
"n": "isConstituentOfTransitive",
"en": "is constituent of transitive",
"fr": "est le constituant de transitif",
"es": "es elemento constitutivo de transitivo",
"c": "Connects a Record or Record Part to another Record or Record Part of which it is a constituent, directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasConstituentOf",
"isPartOfTransitive"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasConstituentTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isContainedByTransitive",
"en": "is contained by transitive",
"fr": "est contenu par transitif",
"es": "está contenido en transitivo",
"c": "Connects a Place to a Place that is, directly or indirectly, contained by it. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasContainedBy",
"isPartOfTransitive"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "containsTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isContentTypeOf",
"en": "is content type of",
"fr": "est le type de contenu de",
"es": "es tipo de contenido de",
"c": "Connects a Content Type to a Record or Record Part whose content it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"ContentType"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasContentOfType"
},
{
"n": "isCopyOf",
"en": "is copy of",
"fr": "est la copie de",
"es": "es copia de",
"c": "Inverse of 'has copy' object property.",
"cm": "RiC-R012i ('is copy of' relation)",
"sup": [
"followsInTime",
"hasGeneticLinkToRecordResource"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"inv": "hasCopy"
},
{
"n": "isCreationDateOf",
"en": "is creation date of",
"fr": "est la date de création de",
"es": "es fecha de creación de",
"c": "Connects a Date to a Record Resource or Instantiation that was or will be created at this Date.",
"cm": "RiC-R080 ('is creation date of' relation)",
"sup": [
"isBeginningDateOf",
"isOrganicProvenanceDateOf"
],
"dom": [
"Date"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasCreationDate",
"chain": {
"rel": "CreationRelation",
"dir": "ds"
}
},
{
"n": "isCreatorOf",
"en": "is creator of",
"fr": "est le créateur de",
"es": "es creador(a) de",
"c": "Inverse of 'has creator' object property.",
"cm": "RiC-R027i ('is creator of 'relation')",
"sup": [
"isOrganicProvenanceOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasCreator",
"chain": {
"rel": "CreationRelation",
"dir": "ts"
}
},
{
"n": "isDateAssociatedWith",
"en": "is date associated with",
"fr": "est une date associée a",
"es": "es fecha asociada con",
"c": "Connects a Date to a Thing with whose existence and lifecycle the Date is associated.",
"cm": "RiC-R068 ('is date associated with' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Date"
],
"rng": [
"Thing"
],
"inv": "isAssociatedWithDate"
},
{
"n": "isDateAssociatedWithRelation",
"en": "is date associated with Relation",
"fr": "est une date associée à la relation",
"es": "es fecha asociada con la relación",
"c": "Connects a Date to an n-ary Relation.",
"cm": "",
"sup": [
"isDateAssociatedWith",
"thingIsContextOfRelation"
],
"dom": [
"Date"
],
"rng": [
"Relation"
],
"inv": "relationHasDate"
},
{
"n": "isDateOfOccurrenceOf",
"en": "is date of occurrence of",
"fr": "est la date d'occurrence de",
"es": "es fecha de ocurrencia de",
"c": "Connects a Date to an Event that occurred at this Date. An event or activity can be recurrent, which implies that one single event can be related to several dates.",
"cm": "RiC-R084 ('is date of occurrence of' relation)",
"sup": [
"isAssociatedWithEvent",
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Event"
],
"inv": "occurredAtDate"
},
{
"n": "isDateTypeOf",
"en": "is date type of",
"fr": "est le type de date de",
"es": "es tipo de fecha de",
"c": "Connects a Date Type to a Date that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"DateType"
],
"rng": [
"Date"
],
"inv": "hasDateType"
},
{
"n": "isDeathDateOf",
"en": "is death date of",
"fr": "est la date de décès de",
"es": "es fecha de muerte de",
"c": "Connects a Date to a Person who died on that Date.",
"cm": "RiC-R072 ('is death date of' relation)",
"sup": [
"isEndDateOf"
],
"dom": [
"Date"
],
"rng": [
"Person"
],
"inv": "hasDeathDate"
},
{
"n": "isDeathPlaceOf",
"en": "is death place of",
"fr": "est le lieu de décès de",
"es": "es lugar de muerte de",
"c": "Connects a Place to a Person who died in that Place.",
"cm": "",
"sup": [
"isPlaceAssociatedWithAgent"
],
"dom": [
"Place"
],
"rng": [
"Person"
],
"inv": "hasDeathPlace"
},
{
"n": "isDerivationDateOf",
"en": "is derivation date of",
"fr": "est la date de dérivation de",
"es": "es fecha de derivación de",
"c": "Connects a Date to an Instantiation from which a new Instantiation was or will be derived at that Date.",
"cm": "",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Instantiation"
],
"inv": "hasDerivationDate",
"chain": {
"rel": "DerivationRelation",
"dir": "ds"
}
},
{
"n": "isDestructionDateOf",
"en": "is destruction date of",
"fr": "est la date de destruction de",
"es": "es fecha de destrucción de",
"c": "Connects a Date to a Record Resource or Instantiation that was or will be destructed at that Date.",
"cm": "",
"sup": [
"isEndDateOf"
],
"dom": [
"Date"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasDestructionDate"
},
{
"n": "isDirectComponentOf",
"en": "is direct component of",
"fr": "est le composant direct de",
"es": "es componente directo de",
"c": "Connects an Instantiation to another Instantiation of which it is a direct component.",
"cm": "",
"sup": [
"isComponentOfTransitive",
"isDirectPartOf"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "hasDirectComponent"
},
{
"n": "isDirectConstituentOf",
"en": "is direct constituent of",
"fr": "est un constituant direct de",
"es": "es elemento constitutivo directo de",
"c": "Connects a Record or Record Part to another Record or Record Part of which it is a direct constituent.",
"cm": "",
"sup": [
"isConstituentOfTransitive",
"isDirectPartOf"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasDirectConstituent"
},
{
"n": "isDirectConstituentOfProxy",
"en": "is direct constituent of proxy",
"fr": "est un constituant direct du proxy",
"es": "es elemento constitutivo directo del proxy",
"c": "Connects a Record or Record Part to a Proxy of a Record or Record Part which it is a direct constituent of.",
"cm": "",
"sup": [
"isConstituentOfProxy",
"isDirectPartOf"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Proxy"
],
"inv": "proxyHasDirectConstituent"
},
{
"n": "isDirectPartOf",
"en": "is direct part of",
"fr": "fait directement partie de",
"es": "es parte directa de",
"c": "Connects a Thing to a Thing of which it is direct constitutive or component part.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "hasDirectPart"
},
{
"n": "isDirectSubdivisionOf",
"en": "is direct subdivision of",
"fr": "est la subdivision directe de",
"es": "es subdivisión directa de",
"c": "Connects a Group to the Group it is a direct subdivision of.",
"cm": "",
"sup": [
"isDirectPartOf",
"isDirectSubordinateTo",
"isSubdivisionOfTransitive"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "hasDirectSubdivision"
},
{
"n": "isDirectSubeventOf",
"en": "is direct subevent of",
"fr": "est un événement constituant directement l’événement",
"es": "es parte directa de evento de",
"c": "Connects an ongoing Event to the Event it is a direct part of.",
"cm": "",
"sup": [
"isDirectPartOf",
"isSubeventOfTransitive"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "hasDirectSubevent"
},
{
"n": "isDirectSubordinateTo",
"en": "is direct subordinate to",
"fr": "est directement subalterne de",
"es": "está directamente subordinado(a) a",
"c": "Connects an Agent to an Agent that is directly hierarchically superior.",
"cm": "",
"sup": [
"isSubordinateToTransitive"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "hasDirectSubordinate"
},
{
"n": "isDirectlyContainedBy",
"en": "is directly contained by",
"fr": "est directement contenu par",
"es": "está directamente contenido en",
"c": "Connects a Place to a Place that directly contains it.",
"cm": "",
"sup": [
"isContainedByTransitive",
"isDirectPartOf"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "directlyContains"
},
{
"n": "isDirectlyIncludedIn",
"en": "is directly included in",
"fr": "est directement inclus dans",
"es": "está directamente incluido en",
"c": "Connects a Record to a Record or Record Set in which it is directly included.",
"cm": "",
"sup": [
"isDirectPartOf",
"isIncludedInTransitive"
],
"dom": [
"Record",
"RecordSet"
],
"rng": [
"RecordSet"
],
"inv": "directlyIncludes"
},
{
"n": "isDirectlyIncludedInProxy",
"en": "is directly included in proxy",
"fr": "est directement inclus dans le proxy",
"es": "está directamente incluido en el proxy",
"c": "Connects a Record or Record Set to a Proxy of a Record Set which it is directly included in.",
"cm": "",
"sup": [
"isDirectPartOf",
"isIncludedInProxy"
],
"dom": [
"Record",
"RecordSet"
],
"rng": [
"Proxy"
],
"inv": "proxyDirectlyIncludes"
},
{
"n": "isDocumentaryFormTypeOf",
"en": "is documentary form type of",
"fr": "est le type de document de",
"es": "es tipo documental de",
"c": "Connects a Documentary Form Type to a Record or Record Part that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"DocumentaryFormType"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasDocumentaryFormType"
},
{
"n": "isDraftOf",
"en": "is draft of",
"fr": "est l’ébauche de",
"es": "es borrador de",
"c": "Connects a draft to the final version of a Record.",
"cm": "RiC-R011 ('is draft of' relation)",
"sup": [
"hasGeneticLinkToRecordResource",
"precedesInTime"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasDraft"
},
{
"n": "isEndDateOf",
"en": "is end date of",
"fr": "est la date de fin de",
"es": "es fecha final de",
"c": "Connects a Date to a Thing whose existence ended on that Date.",
"cm": "RiC-R071 ('is end date of' relation)",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Thing"
],
"inv": "hasEndDate"
},
{
"n": "isEquivalentTo",
"en": "is equivalent to",
"fr": "est l’équivalent de",
"es": "equivale a",
"c": "Connects two Things that are considered equivalent.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"chr": [
"SymmetricProperty"
]
},
{
"n": "isEventAssociatedWith",
"en": "is event associated with",
"fr": "est un événement associé a",
"es": "es evento asociado con",
"c": "Connects an Event to a Thing that is associated with the existence and lifecycle of the Event.",
"cm": "RiC-R057 ('is event associated with' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Event"
],
"rng": [
"Thing"
],
"inv": "isAssociatedWithEvent",
"chain": {
"rel": "EventRelation",
"dir": "st"
}
},
{
"n": "isEventTypeOf",
"en": "is event type of",
"fr": "est le type d’événement de",
"es": "es tipo de evento de",
"c": "Connects an Event Type to an Event that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"EventType"
],
"rng": [
"Event"
],
"inv": "hasEventType"
},
{
"n": "isEvidencedBy",
"en": "is evidenced by",
"fr": "est attestée par",
"es": "se evidencia en",
"c": "Connects a Relation to a Record Resource that is used for proving is existence or describing it.",
"cm": "Object property implementation of RiC-RA05 (Source of Relation attribute).",
"sup": [
"relationConnects"
],
"dom": [
"Relation"
],
"rng": [
"RecordResource"
],
"inv": "evidences"
},
{
"n": "isExtentOf",
"en": "is extent of",
"fr": "est la mesure de",
"es": "es extensión de",
"c": "Connects an Extent to a Thing",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Extent"
],
"rng": [
"Thing"
],
"inv": "hasExtent"
},
{
"n": "isExtentTypeOf",
"en": "is extent type of",
"fr": "est le type de mesure de",
"es": "es tipo de extensión de",
"c": "Connects an Extent Type to an Extent that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"ExtentType"
],
"rng": [
"Extent"
],
"inv": "hasExtentType"
},
{
"n": "isFamilyTypeOf",
"en": "is family type of",
"fr": "est le type de famille de",
"es": "es tipo de familia de",
"c": "Connects a Family Type to a Family that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"FamilyType"
],
"rng": [
"Family"
],
"inv": "hasFamilyType"
},
{
"n": "isFromUseDateOf",
"en": "is from use date of",
"fr": "est la date à partir de laquelle est utilisé",
"es": "es fecha desde la que se usa de",
"c": "Connects a Date to an Appellation, when it is the date at which the Appellation was first used.",
"cm": "",
"sup": [
"isBeginningDateOf"
],
"dom": [
"Date"
],
"rng": [
"Appellation"
],
"inv": "wasUsedFromDate"
},
{
"n": "isFunctionallyEquivalentTo",
"en": "is functionally equivalent to",
"fr": "est fonctionnellement équivalente à",
"es": "equivale funcionalmente a",
"c": "Connects two Instantiations which may be considered as equivalent. This relation is symmetric.",
"cm": "RiC-R035 ('is functionally equivalent to' relation)",
"sup": [
"isEquivalentTo",
"isInstantiationAssociatedWithInstantiation"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "FunctionalEquivalenceRelation",
"dir": "sym"
}
},
{
"n": "isIdentifierTypeOf",
"en": "is identifier type of",
"fr": "est le type d’identifiant de",
"es": "es tipo de identificador de",
"c": "Connects an Identifier Type and an Identifier that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"IdentifierType"
],
"rng": [
"Identifier"
],
"inv": "hasIdentifierType"
},
{
"n": "isIncludedInProxy",
"en": "is included in proxy",
"fr": "est inclus dans le proxy",
"es": "está incluido en el proxy",
"c": "Connects a Record or Record Set to a Proxy of a Record Set which it is included in, directly or indirectly.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Record",
"RecordSet"
],
"rng": [
"Proxy"
],
"inv": "proxyIncludes"
},
{
"n": "isIncludedInTransitive",
"en": "is included in transitive",
"fr": "est inclus dans transitif",
"es": "está incluido en transitivo",
"c": "Connects a Record to a Record or Record Set in which it is directly or indirectly included. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasIncludedIn",
"isPartOfTransitive"
],
"dom": [
"Record",
"RecordSet"
],
"rng": [
"RecordSet"
],
"inv": "includesTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isInstantiationAssociatedWithInstantiation",
"en": "is instantiation associated with instantiation",
"fr": "est associée à l’instanciation",
"es": "se asocia con la instanciación",
"c": "Connects two Instantiations. This relation is symmetric.",
"cm": "RiC-R034 ('is instantiation associated with instantiation' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "InstantiationToInstantiationRelation",
"dir": "sym"
}
},
{
"n": "isLastUpdateDateOf",
"en": "is last update date of",
"fr": "est la date de dernière mise à jour de",
"es": "es fecha de última actualización de",
"c": "Connects a Date and a Thing that was last modified at this Date.",
"cm": "",
"sup": [
"isModificationDateOf"
],
"dom": [
"Date"
],
"rng": [
"Thing"
],
"inv": "wasLastUpdatedAtDate"
},
{
"n": "isMainThingRepresentedByContentOf",
"en": "is main thing represented by content of",
"fr": "est la chose principale représentée par le contenu de",
"es": "es lo principal representado por el contenido de",
"c": "Inverse of 'has content which mainly represents' object property.",
"cm": "",
"sup": [
"isOrWasMainSubjectOf",
"isRepresentedByContentOf"
],
"dom": [
"Thing"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasContentWhichMainlyRepresents"
},
{
"n": "isMigrationDateOf",
"en": "is migration date of",
"fr": "est la date de migration de",
"es": "es fecha de migración de",
"c": "Connects a Date to an Instantiation that was or will be migrated at that Date.",
"cm": "",
"sup": [
"isDerivationDateOf"
],
"dom": [
"Date"
],
"rng": [
"Instantiation"
],
"inv": "hasMigrationDate",
"chain": {
"rel": "MigrationRelation",
"dir": "ds"
}
},
{
"n": "isModificationDateOf",
"en": "is modification date of",
"fr": "est une date de modification de",
"es": "es fecha de modificación de",
"c": "Connects a Date to a Thing that was modified on that Date.",
"cm": "RiC-R073 ('is modification date of' relation)",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Thing"
],
"inv": "hasModificationDate"
},
{
"n": "isOrWasAccumulationDateOfAllMembersOf",
"en": "is or was accumulation date of all members of",
"fr": "est ou a été la date de accumulation de tous les membres de",
"es": "es o era fecha de acumulación de todos los miembros de",
"c": "Connects a Date to a Record Set all of whose present or past members were or will be accumulated at this Date.",
"cm": "",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithAccumulationDate"
},
{
"n": "isOrWasAccumulationDateOfMostMembersOf",
"en": "is or was accumulation date of most members of",
"fr": "est ou a été la date d'accumulation de la plupart des membres de",
"es": "es o era fecha de acumulación de la mayoría de los miembros de",
"c": "Connects a Date to a Record Set most of whose present or past members were or will be accumulated at this Date.",
"cm": "",
"sup": [
"isOrWasAccumulationDateOfSomeMembersOf"
],
"dom": [
"Date"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadMostMembersWithAccumulationDate"
},
{
"n": "isOrWasAccumulationDateOfSomeMembersOf",
"en": "is or was accumulation date of some members of",
"fr": "est ou a été la date d'accumulation de certains membres de",
"es": "es o era fecha de acumulación de algunos miembros de",
"c": "Connects a Date to a Record Set some of whose present or past members were or will be accumulated at this Date.",
"cm": "",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithAccumulationDate"
},
{
"n": "isOrWasActiveAtDate",
"en": "is or was active at date",
"fr": "est ou a été actif à la date",
"es": "está o estuvo activo en la fecha",
"c": "Inverse of 'is or was activity date of' object property.",
"cm": "",
"sup": [
"isAssociatedWithDate"
],
"dom": [
"Agent"
],
"rng": [
"Date"
],
"inv": "isOrWasActivityDateOf",
"chain": {
"rel": "PerformanceRelation",
"dir": "td"
}
},
{
"n": "isOrWasActivityDateOf",
"en": "is or was date of activity of",
"fr": "est ou a été la date d’activité de",
"es": "es o era fecha de actividad de",
"c": "Connects a Date to an Agent that is or was active at that Date.",
"cm": "",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Agent"
],
"inv": "isOrWasActiveAtDate",
"chain": {
"rel": "PerformanceRelation",
"dir": "dt"
}
},
{
"n": "isOrWasAdjacentTo",
"en": "is or was adjacent to",
"fr": "est ou a été adjacent à",
"es": "es o era un lugar contiguo a",
"c": "Connects two Places that are or were geographically adjacent. This relation is symmetric.",
"cm": "RiC-R077 ('is or was adjacent to' relation)",
"sup": [
"isAssociatedWithPlace",
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"chr": [
"SymmetricProperty"
]
},
{
"n": "isOrWasAffectedBy",
"en": "is or was affected by",
"fr": "est ou a été affecté par",
"es": "es o era afectado por",
"c": "Inverse of 'affects or affected' object property.",
"cm": "RiC-R059i ('is or was affected by' relation)",
"sup": [
"isOrWasParticipantIn"
],
"dom": [
"Thing"
],
"rng": [
"Event"
],
"inv": "affectsOrAffected"
},
{
"n": "isOrWasAgentNameOf",
"en": "is or was agent name of",
"fr": "est ou a été le nom de",
"es": "es o era el nombre de agente de",
"c": "Connects an Agent Name to an Agent it designates or designated.",
"cm": "",
"sup": [
"isOrWasNameOf"
],
"dom": [
"AgentName"
],
"rng": [
"Agent"
],
"inv": "hasOrHadAgentName"
},
{
"n": "isOrWasAnalogueInstantiationOf",
"en": "is or was analogue instantiation of",
"fr": "est ou a été une instanciation analogique de",
"es": "es or era instanciación analogica de",
"c": "Inverse of 'has or had analogue instantiation' object property.",
"cm": "",
"sup": [
"isOrWasInstantiationOf"
],
"dom": [
"Instantiation"
],
"rng": [
"RecordResource"
],
"inv": "hasOrHadAnalogueInstantiation"
},
{
"n": "isOrWasAppellationOf",
"en": "is or was appellation of",
"fr": "est ou a été l’appellation de",
"es": "es o era la denominación de",
"c": "Connects an Appellation to a Thing that it designates or designated.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Appellation"
],
"rng": [
"Thing"
],
"inv": "hasOrHadAppellation",
"chain": {
"rel": "AppellationRelation",
"dir": "st"
}
},
{
"n": "isOrWasAttendedByStudent",
"en": "is or was attended by student",
"fr": "est ou a été fréquenté par l’étudiant",
"es": "es o fue atendido por el estudiante",
"c": "Inverse of 'studies or studied at' object property.",
"cm": "",
"sup": [
"hasOrHadMember"
],
"dom": [
"Group"
],
"rng": [
"Person"
],
"inv": "studiesOrStudiedAt",
"chain": {
"rel": "StudyAtRelation",
"dir": "st"
}
},
{
"n": "isOrWasComponentOf",
"en": "is or was component of",
"fr": "est ou a été un composant de",
"es": "es o era componente de",
"c": "Inverse of 'has or had component' object property.",
"cm": "RiC-R004i ('is or was component of' relation)",
"sup": [
"isInstantiationAssociatedWithInstantiation",
"isOrWasPartOf"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "hasOrHadComponent"
},
{
"n": "isOrWasConstituentOf",
"en": "is or was constituent of",
"fr": "est ou a été un constituant de",
"es": "es o era elemento constitutivo de",
"c": "Inverse of 'has or had constituent' object property.",
"cm": "RiC-R003i ('is or was constituent of' relation)",
"sup": [
"isOrWasPartOf",
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasOrHadConstituent"
},
{
"n": "isOrWasContainedBy",
"en": "is or was contained by",
"fr": "est ou a été contenu par",
"es": "está o estaba contenido en",
"c": "Inverse of 'contains or contained' object property.",
"cm": "RiC-R007i ('is or was contained by' relation)",
"sup": [
"isAssociatedWithPlace",
"isOrWasPartOf",
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "containsOrContained"
},
{
"n": "isOrWasContentTypeOfAllMembersOf",
"en": "is or was content type of all members of",
"fr": "est ou a été le type de contenu de tous les membres de",
"es": "es o era tipo de contenido de todos los miembros de",
"c": "Connects a Content Type and a Record Set whose all past or present Record or Record Part members have that Content Type.",
"cm": "",
"sup": [
"isOrWasTypeOfAllMembersOf"
],
"dom": [
"ContentType"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithContentType"
},
{
"n": "isOrWasContentTypeOfSomeMembersOf",
"en": "is or was content type of some members of",
"fr": "est ou a été le type de contenu de certains membres de",
"es": "es o era tipo de contenido de algunos miembros de",
"c": "Connects a Content Type and a Record Set whose some past or present Record or Record Part members have that Content Type.",
"cm": "",
"sup": [
"isOrWasTypeOfSomeMembersOf"
],
"dom": [
"ContentType"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithContentType"
},
{
"n": "isOrWasControllerOf",
"en": "is or was controller of",
"fr": "contrôle ou a contrôlé",
"es": "es o era controlador de",
"c": "Connects an Agent to another Agent it controls or controlled.",
"cm": "RiC-R041 ('is or was controller of' relation)",
"sup": [
"hasOrHadAuthorityOver",
"hasOrHadSubordinate"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "hasOrHadController",
"chain": {
"rel": "AgentControlRelation",
"dir": "st"
}
},
{
"n": "isOrWasCoordinatesOf",
"en": "is or was coordinates of",
"fr": "ont ou ont été les coordonnées de",
"es": "son o eran coordenadas de lugar de",
"c": "Connects an instance of Coordinates to a Physical Location it locates or located on earth, according to some reference system.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Coordinates"
],
"rng": [
"PhysicalLocation"
],
"inv": "hasOrHadCoordinates"
},
{
"n": "isOrWasCorporateBodyTypeOf",
"en": "is or was corporate body type of",
"fr": "est ou a été le type de collectivité de",
"es": "es o era tipo de institución de",
"c": "Connects a Corporate Body Type to a Corporate Body that it categorizes or categorized.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"CorporateBodyType"
],
"rng": [
"CorporateBody"
],
"inv": "hasOrHadCorporateBodyType"
},
{
"n": "isOrWasCreationDateOfAllMembersOf",
"en": "is or was creation date of all members of",
"fr": "est ou a été la date de création de tous les membres de",
"es": "es o era fecha de creación de todos los miembros de",
"c": "Connects a Date to a Record Set all of whose present or past members were or will be created at this Date.",
"cm": "RiC-R081 ('is or was creation date of all members of' relation)",
"sup": [
"isBeginningDateOf"
],
"dom": [
"Date"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithCreationDate"
},
{
"n": "isOrWasCreationDateOfMostMembersOf",
"en": "is or was creation date of most members of",
"fr": "est ou a été la date de création de la plupart des membres de",
"es": "es o era fecha de creación de la mayoría de los miembros de",
"c": "Connects a Date to a Record Set most of whose present or past members were or will be created at this Date.",
"cm": "RiC-R083 ('is or was creation date of most members of' relation)",
"sup": [
"isOrWasCreationDateOfSomeMembersOf"
],
"dom": [
"Date"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadMostMembersWithCreationDate"
},
{
"n": "isOrWasCreationDateOfSomeMembersOf",
"en": "is or was creation date of some members of",
"fr": "est ou a été la date de création de certains membres de",
"es": "es o era fecha de creación de algunos miembros de",
"c": "Connects a Date to a Record Set some of whose present or past members were or will be created at this Date.",
"cm": "RiC-R082 ('is or was creation date of some members of' relation)",
"sup": [
"isBeginningDateOf"
],
"dom": [
"Date"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithCreationDate"
},
{
"n": "isOrWasDemographicGroupOf",
"en": "is or was demographic group of",
"fr": "est ou a été le groupe démographique de",
"es": "es o era grupo demográfico de",
"c": "Connects a Demographic Group to a Person or Group which belongs or belonged to it.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"DemographicGroup"
],
"rng": [
"Group",
"Person"
],
"inv": "hasOrHadDemographicGroup"
},
{
"n": "isOrWasDerivedFromInstantiation",
"en": "is or was derived from instantiation",
"fr": "est ou a été une instanciation dérivée de",
"es": "es o era un derivado de instanciación",
"c": "Inverse of 'has or had derived instantiation' object property.",
"cm": "RiC-R014i ('is or was derived from instantiation' relation)",
"sup": [
"followsInTime",
"isInstantiationAssociatedWithInstantiation"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "hasOrHadDerivedInstantiation",
"chain": {
"rel": "DerivationRelation",
"dir": "ts"
}
},
{
"n": "isOrWasDescribedBy",
"en": "is or was described by",
"fr": "est ou a été décrit par",
"es": "es o fue descrito por",
"c": "Inverse of 'describes or described' object property.",
"cm": "RiC-R021i ('is or was described by' relation)",
"sup": [
"isOrWasSubjectOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordResource"
],
"inv": "describesOrDescribed"
},
{
"n": "isOrWasDigitalInstantiationOf",
"en": "is or was digital instantiation of",
"fr": "est ou a été une instanciation numérique de",
"es": "es o era instanciación digital de",
"c": "Inverse of 'has or had digital instantiation' object property.",
"cm": "",
"sup": [
"isOrWasInstantiationOf"
],
"dom": [
"Instantiation"
],
"rng": [
"RecordResource"
],
"inv": "hasOrHadDigitalInstantiation"
},
{
"n": "isOrWasDocumentaryFormTypeOfAllMembersOf",
"en": "is or was documentary form type of all members of",
"fr": "est ou a été le type de document de tous les membres de",
"es": "es o era tipo documental de todos los miembros de",
"c": "Connects a Documentary Form Type and a Record Set whose all past or present Record or Record Part members have that Documentary Form Type.",
"cm": "",
"sup": [
"isOrWasTypeOfAllMembersOf"
],
"dom": [
"DocumentaryFormType"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithDocumentaryFormType"
},
{
"n": "isOrWasDocumentaryFormTypeOfSomeMembersOf",
"en": "is or was documentary form type of some members of",
"fr": "est ou a été le type de document de certains membres de",
"es": "es o era tipo documental de algunos miembros de",
"c": "Connects a Documentary Form Type and a Record Set whose some past or present Record or Record Part members have that Documentary Form Type.",
"cm": "",
"sup": [
"isOrWasTypeOfSomeMembersOf"
],
"dom": [
"DocumentaryFormType"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithDocumentaryFormType"
},
{
"n": "isOrWasEmployerOf",
"en": "is or was employer of",
"fr": "a ou a été l'employeur de",
"es": "es o era empleador(a) de",
"c": "Connects a Corporate Body or a Person to a Person who is or was their employee.",
"cm": "",
"sup": [
"isOrWasControllerOf"
],
"dom": [
"CorporateBody",
"Person"
],
"rng": [
"Person"
],
"inv": "hasOrHadEmployer"
},
{
"n": "isOrWasEnforcedBy",
"en": "is or was enforced by",
"fr": "est ou a été imposé par",
"es": "es o era una regla aplicada por",
"c": "Connects a Rule to an Agent that enforces or enforced the Rule.",
"cm": "RiC-R066 ('is or was enforced by' relation)",
"sup": [
"isRuleAssociatedWith"
],
"dom": [
"Rule"
],
"rng": [
"Agent"
],
"inv": "isOrWasResponsibleForEnforcing"
},
{
"n": "isOrWasExpressedBy",
"en": "is or was expressed by",
"fr": "est ou a été exprimé par",
"es": "es o era una regla expresada en",
"c": "Connects a Rule to a Record Resource that expresses or expressed the Rule.",
"cm": "RiC-R064 ('is or was expressed by' relation)",
"sup": [
"isRuleAssociatedWith"
],
"dom": [
"Rule"
],
"rng": [
"RecordResource"
],
"inv": "expressesOrExpressed"
},
{
"n": "isOrWasHolderOf",
"en": "is or was holder of",
"fr": "détient ou a détenu",
"es": "es o era conservador de",
"c": "Connects an Agent to a Record Resource or Instantiation that the Agent holds or held.",
"cm": "RiC-R039 ('is or was holder of' relation)",
"sup": [
"isOrWasManagerOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasOrHadHolder",
"chain": {
"rel": "RecordResourceHoldingRelation",
"dir": "st"
}
},
{
"n": "isOrWasHolderOfIntellectualPropertyRightsOf",
"en": "is or was holder of intellectual property rights of",
"fr": "détient ou a détenu les droits de propriété intellectuelle sur",
"es": "es o era conservador de derechos de propiedad intelectual de",
"c": "Connects an Agent to a Record Resource or Instantiation on which the Agent has or had some intellectual property rights.",
"cm": "RiC-R040 ('is or was holder of intellectual property rights of' relation)",
"sup": [
"hasOrHadAuthorityOver"
],
"dom": [
"Group",
"Person",
"Position"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasOrHadIntellectualPropertyRightsHolder",
"chain": {
"rel": "IntellectualPropertyRightsRelation",
"dir": "st"
}
},
{
"n": "isOrWasIdentifierOf",
"en": "is or was identifier of",
"fr": "est ou a été l’identifiant de",
"es": "es o era identificador de",
"c": "Connects an Identifier to a Thing that it identified or identifies.",
"cm": "",
"sup": [
"isOrWasAppellationOf"
],
"dom": [
"Identifier"
],
"rng": [
"Thing"
],
"inv": "hasOrHadIdentifier"
},
{
"n": "isOrWasIncludedIn",
"en": "is or was included in",
"fr": "est ou a été inclus dans",
"es": "está o estaba incluido en",
"c": "Inverse of 'includes or included' object property.",
"cm": "RiC-R024i ('is or was included in' relation)",
"sup": [
"isOrWasPartOf",
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"Record",
"RecordSet"
],
"rng": [
"RecordSet"
],
"inv": "includesOrIncluded"
},
{
"n": "isOrWasInstantiationOf",
"en": "is or was instantiation of",
"fr": "est ou a été une instanciation de",
"es": "es o era instanciación de",
"c": "Inverse of 'has or had instantiation' object property.",
"cm": "RiC-R025i ('is or was instantiation of' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Instantiation"
],
"rng": [
"RecordResource"
],
"inv": "hasOrHadInstantiation",
"chain": {
"rel": "RecordResourceToInstantiationRelation",
"dir": "ts"
}
},
{
"n": "isOrWasJurisdictionOf",
"en": "is or was jurisdiction of",
"fr": "est ou a été le ressort de",
"es": "es o era jurisdicción de",
"c": "Connects a Place to an Agent that has or had jurisdiction over the Place.",
"cm": "RiC-R076 ('is or was jurisdiction of' relation)",
"sup": [
"isPlaceAssociatedWithAgent"
],
"dom": [
"Place"
],
"rng": [
"Agent"
],
"inv": "hasOrHadJurisdiction"
},
{
"n": "isOrWasLanguageOf",
"en": "is or was language of",
"fr": "est ou a été la langue de",
"es": "es o era lengua de",
"c": "Connects a Language to an Agent, Record or Record Part that uses or used it.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Language"
],
"rng": [
"Agent",
"Record",
"RecordPart"
],
"inv": "hasOrHadLanguage"
},
{
"n": "isOrWasLanguageOfAllMembersOf",
"en": "is or was language of all members of",
"fr": "est ou a été la langue de tous les membres de",
"es": "es o era lengua de todos los miembros de",
"c": "Connects a Language and a Record Set whose all present or past Record or Record Part members use that Language.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Language"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithLanguage"
},
{
"n": "isOrWasLanguageOfSomeMembersOf",
"en": "is or was language of some members of",
"fr": "est ou a été la langue de certains membres de",
"es": "es o era lengua de algunos miembros de",
"c": "Connects a Language and a Record Set whose some present or past Record or Record Part members use that Language.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Language"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithLanguage"
},
{
"n": "isOrWasLeaderOf",
"en": "is or was leader of",
"fr": "est ou a été le dirigeant de",
"es": "es o era líder de",
"c": "Connects a Person to the Group that Person leads or led in the past.",
"cm": "RiC-R042 ('is or was leader of' relation)",
"sup": [
"isOrWasControllerOf"
],
"dom": [
"Person"
],
"rng": [
"Group"
],
"inv": "hasOrHadLeader",
"chain": {
"rel": "LeadershipRelation",
"dir": "st"
}
},
{
"n": "isOrWasLegalStatusOf",
"en": "is or was legal status of",
"fr": "est ou a été le statut légal de",
"es": "es o era status jurídico de",
"c": "Connects a Legal Status to an Agent or Record Resource that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"LegalStatus"
],
"rng": [
"Agent",
"Record",
"RecordPart"
],
"inv": "hasOrHadLegalStatus"
},
{
"n": "isOrWasLegalStatusOfAllMembersOf",
"en": "is or was legal status of all members of",
"fr": "est ou a été le statut légal de tous les membres de",
"es": "es o era status jurídico de todos los miembros de",
"c": "Connects a Legal Status and a Record Set whose all past or present Record or Record Part members have that Legal Status.",
"cm": "",
"sup": [
"isOrWasTypeOfAllMembersOf"
],
"dom": [
"LegalStatus"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithLegalStatus"
},
{
"n": "isOrWasLegalStatusOfSomeMembersOf",
"en": "is or was legal status of some members of",
"fr": "est ou a été le statut légal de certains membres de",
"es": "es o era status jurídico de algunos miembros de",
"c": "Connects a Legal Status and a Record Set whose some past or present Record or Record Part members have that Legal Status.",
"cm": "",
"sup": [
"isOrWasTypeOfSomeMembersOf"
],
"dom": [
"LegalStatus"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithLegalStatus"
},
{
"n": "isOrWasLocationOf",
"en": "is or was location of",
"fr": "est ou a été la localisation de",
"es": "es o era localización de",
"c": "Connects a Place to a Thing that is or was located in the Place.",
"cm": "RiC-R075 ('is or was location of' relation)",
"sup": [
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"Thing"
],
"inv": "hasOrHadLocation"
},
{
"n": "isOrWasLocationOfAgent",
"en": "is or was location of agent",
"fr": "est ou a été la localisation de l'agent",
"es": "es o era localización de agente",
"c": "Connects a Place to an Agent that is or was located in this Place.",
"cm": "",
"sup": [
"isOrWasLocationOf",
"isPlaceAssociatedWithAgent"
],
"dom": [
"Place"
],
"rng": [
"Agent"
],
"inv": "agentHasOrHadLocation"
},
{
"n": "isOrWasMainSubjectOf",
"en": "is or was main subject of",
"fr": "est ou a été le sujet principal de",
"es": "es o era la materia principal de",
"c": "Inverse of 'has or had main subject' object property.",
"cm": "RiC-R020i ('is or was main subject of' relation)",
"sup": [
"isOrWasSubjectOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordResource"
],
"inv": "hasOrHadMainSubject"
},
{
"n": "isOrWasMainSubjectOfAllMembersOf",
"en": "is or was main subject of all members of",
"fr": "est ou a été le sujet principal de tous les membres de",
"es": "es o era la materia principal de todos los miembros de",
"c": "Inverse of 'has or had all members with main subject' object property.",
"cm": "",
"sup": [
"isOrWasMainSubjectOf",
"isOrWasSubjectOfAllMembersOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithMainSubject"
},
{
"n": "isOrWasMainSubjectOfSomeMembersOf",
"en": "is or was main subject of some members of",
"fr": "est ou a été le sujet principal de certains membres de",
"es": "es o era la materia principal de algunos miembros de",
"c": "Inverse of 'has or had some members with main subject' object property.",
"cm": "",
"sup": [
"isOrWasSubjectOfSomeMembersOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithMainSubject"
},
{
"n": "isOrWasMainThingRepresentedByContentOfSomeMembersOf",
"en": "is or was main thing represented by content of some members of",
"fr": "est ou a été la chose principale représentée par le contenu de certains membres de",
"es": "es o era lo principal representado por el contenido de algunos miembros de",
"c": "Inverse of 'has or had some members whose content mainly represents' object property.",
"cm": "",
"sup": [
"isOrWasMainSubjectOfSomeMembersOf",
"isOrWasRepresentedByContentOfSomeMembersOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWhoseContentMainlyRepresents"
},
{
"n": "isOrWasManagerOf",
"en": "is or was manager of",
"fr": "est ou a été le gestionnaire de",
"es": "es o era gestor de",
"c": "Connects an Agent to a Record Resource or Instantiation that the Agent managed or manages.",
"cm": "RiC-R038 ('is or was manager of' relation)",
"sup": [
"hasOrHadAuthorityOver"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasOrHadManager",
"chain": {
"rel": "ManagementRelation",
"dir": "st"
}
},
{
"n": "isOrWasMandateTypeOf",
"en": "is or was mandate type of",
"fr": "est ou a été le type de mandat de",
"es": "es o era tipo de norma de",
"c": "Connects a Mandate Type to a Mandate that it categorized or categorizes.",
"cm": "",
"sup": [
"isOrWasRuleTypeOf"
],
"dom": [
"MandateType"
],
"rng": [
"Mandate"
],
"inv": "hasOrHadMandateType"
},
{
"n": "isOrWasMemberOf",
"en": "is or was member of",
"fr": "est ou a été membre de",
"es": "es o era miembro de",
"c": "Inverse of 'has or had member' object property.",
"cm": "RiC-R055i ('is or was member of' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Person"
],
"rng": [
"Group"
],
"inv": "hasOrHadMember",
"chain": {
"rel": "MembershipRelation",
"dir": "ts"
}
},
{
"n": "isOrWasNameOf",
"en": "is or was name of",
"fr": "est ou a été le nom de",
"es": "es o era nombre de",
"c": "Connects a Name to a Thing that it designated or designates.",
"cm": "",
"sup": [
"isOrWasAppellationOf"
],
"dom": [
"Name"
],
"rng": [
"Thing"
],
"inv": "hasOrHadName"
},
{
"n": "isOrWasOccupationTypeOf",
"en": "is or was occupation type of",
"fr": "est ou a été le type d’occupation de",
"es": "es o era tipo de ocupación de",
"c": "Connects an Occupation Type to a Person whose occupation is or was categorized by it.",
"cm": "",
"sup": [
"isOrWasDemographicGroupOf"
],
"dom": [
"OccupationType"
],
"rng": [
"Person"
],
"inv": "hasOrHadOccupationOfType"
},
{
"n": "isOrWasOccupiedBy",
"en": "is or was occupied by",
"fr": "est ou a été occupé par",
"es": "está o estaba ocupado por",
"c": "Inverse of 'occupies or occupied' object property.",
"cm": "RiC-R054i ('is or was occupied by' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Position"
],
"rng": [
"Person"
],
"inv": "occupiesOrOccupied",
"chain": {
"rel": "PositionHoldingRelation",
"dir": "ts"
}
},
{
"n": "isOrWasOwnerOf",
"en": "is or was owner of",
"fr": "est ou a été propriétaire de",
"es": "es o era poseedor(a) de",
"c": "Connects a Group, Person or Position to a Thing that this Agent owns or owned.",
"cm": "RiC-R037 ('is or was owner of' relation)",
"sup": [
"hasOrHadAuthorityOver"
],
"dom": [
"Group",
"Person",
"Position"
],
"rng": [
"Thing"
],
"inv": "hasOrHadOwner",
"chain": {
"rel": "OwnershipRelation",
"dir": "st"
}
},
{
"n": "isOrWasPartOf",
"en": "is or was part of",
"fr": "est ou a été une partie de",
"es": "es o era parte de",
"c": "Inverse of 'has or had part' relation.",
"cm": "RiC-R002i ('is or was part of' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "hasOrHadPart",
"chain": {
"rel": "WholePartRelation",
"dir": "ts"
}
},
{
"n": "isOrWasParticipantIn",
"en": "is or was participant in",
"fr": "participe ou a participé à",
"es": "es o era participante de",
"c": "Inverse of 'has or had participant' object property.",
"cm": "RiC-R058i ('is or was participant in' relation)",
"sup": [
"isAssociatedWithEvent"
],
"dom": [
"Thing"
],
"rng": [
"Event"
],
"inv": "hasOrHadParticipant"
},
{
"n": "isOrWasPerformedBy",
"en": "is or was performed by",
"fr": "est ou a été réalisée par",
"es": "es o fue desarrollado por",
"c": "Connects an Activity to an Agent that performed or performs the Activity.",
"cm": "RiC-R060 ('is or was performed by' relation)",
"sup": [
"hasOrHadParticipant"
],
"dom": [
"Activity"
],
"rng": [
"Agent"
],
"inv": "performsOrPerformed",
"chain": {
"rel": "PerformanceRelation",
"dir": "st"
}
},
{
"n": "isOrWasPhysicalLocationOf",
"en": "is or was physical location of",
"fr": "a ou a été la localisation physique de",
"es": "es o era localización física de",
"c": "Connects a Physical Location to a Place, when it is or was its location.",
"cm": "",
"sup": [
"isAssociatedWithPlace"
],
"dom": [
"PhysicalLocation"
],
"rng": [
"Place"
],
"inv": "hasOrHadPhysicalLocation"
},
{
"n": "isOrWasPlaceNameOf",
"en": "is or was place name of",
"fr": "a ou a été le nom de lieu de",
"es": "es o era nombre de lugar de",
"c": "Connects a Place Name to a Place that was or is designated by it.",
"cm": "",
"sup": [
"isOrWasNameOf"
],
"dom": [
"PlaceName"
],
"rng": [
"Place"
],
"inv": "hasOrHadPlaceName"
},
{
"n": "isOrWasPlaceTypeOf",
"en": "is or was place type of",
"fr": "a ou a été le type de lieu de",
"es": "es o era tipo de lugar de",
"c": "Connects a Place Type to a Place that is or was categorized by it.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"PlaceType"
],
"rng": [
"Place"
],
"inv": "hasOrHadPlaceType"
},
{
"n": "isOrWasRecordStateOfAllMembersOf",
"en": "is or was record state of all members of",
"fr": "a ou a été l’état de tous les membres de",
"es": "es o era estado de documento de todos los miembros de",
"c": "Connects a Record State and a Record Set whose all past or present Record or Record Part members have that Record State.",
"cm": "",
"sup": [
"isOrWasTypeOfAllMembersOf"
],
"dom": [
"RecordState"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithRecordState"
},
{
"n": "isOrWasRecordStateOfSomeMembersOf",
"en": "is or was record state of some members of",
"fr": "a ou a été l’état de certains membres de",
"es": "es o era estado de documento de algunos miembros de",
"c": "Connects a Record State and a Record Set whose some past or present Record or Record Part members have that Record State.",
"cm": "",
"sup": [
"isOrWasTypeOfSomeMembersOf"
],
"dom": [
"RecordState"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithRecordState"
},
{
"n": "isOrWasRegulatedBy",
"en": "is or was regulated by",
"fr": "est ou a été régulé par",
"es": "está o estaba regulado por",
"c": "Inverse of 'regulates or regulated' object property.",
"cm": "RiC-R063i ('is or was regulated by' relation)",
"sup": [
"isAssociatedWithRule"
],
"dom": [
"Thing"
],
"rng": [
"Rule"
],
"inv": "regulatesOrRegulated"
},
{
"n": "isOrWasRepresentedByContentOfSomeMembersOf",
"en": "is or was represented by content of some members of",
"fr": "est ou a été représenté par le contenu de certains membres de",
"es": "es o era representado por el contenido de algunos miembros de",
"c": "Inverse of 'has or had some members whose content represents' object property.",
"cm": "",
"sup": [
"isOrWasSubjectOfSomeMembersOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWhoseContentRepresents"
},
{
"n": "isOrWasResponsibleForEnforcing",
"en": "is or was responsible for enforcing",
"fr": "impose ou a imposé",
"es": "es o era responsable de aplicar",
"c": "Inverse of 'is or was enforced by' object property.",
"cm": "RiC-R066i ('is or was responsible for enforcing' relation)",
"sup": [
"isAssociatedWithRule"
],
"dom": [
"Agent"
],
"rng": [
"Rule"
],
"inv": "isOrWasEnforcedBy"
},
{
"n": "isOrWasRuleTypeOf",
"en": "is or was rule type of",
"fr": "est ou a été le type de règle de",
"es": "es o era tipo de regla de",
"c": "Connects a Rule Type to a Rule that it categorized or categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"RuleType"
],
"rng": [
"Rule"
],
"inv": "hasOrHadRuleType"
},
{
"n": "isOrWasSubdivisionOf",
"en": "is or was subdivision of",
"fr": "est ou a été une subdivision de",
"es": "es o era subdivisión de",
"c": "Inverse of 'has or had subdivision' object property.",
"cm": "RiC-R005i ('is or was subdivision' relation)",
"sup": [
"isOrWasPartOf",
"isOrWasSubordinateTo"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "hasOrHadSubdivision",
"chain": {
"rel": "GroupSubdivisionRelation",
"dir": "ts"
}
},
{
"n": "isOrWasSubeventOf",
"en": "is or was subevent of",
"fr": "est ou a été un événement constituant de",
"es": "es o era parte de evento de",
"c": "Inverse of 'has or had subevent' object property.",
"cm": "RiC-R006i ('is or was subevent of' relation)",
"sup": [
"isAssociatedWithEvent",
"isEventAssociatedWith",
"isOrWasPartOf"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "hasOrHadSubevent"
},
{
"n": "isOrWasSubjectOf",
"en": "is or was subject of",
"fr": "est ou a été le sujet de",
"es": "es o era materia de",
"c": "Inverse of 'has or had subject' object property.",
"cm": "RIc-R019i ('is or was subject of' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"RecordResource"
],
"inv": "hasOrHadSubject"
},
{
"n": "isOrWasSubjectOfAllMembersOf",
"en": "is or was subject of all members of",
"fr": "est ou a été le sujet de tous les membres de",
"es": "es o era la matería de todos los miembros de",
"c": "Inverse of 'has or had all members with subject' object property.",
"cm": "",
"sup": [
"isOrWasSubjectOf"
],
"dom": [
"Thing"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithSubject"
},
{
"n": "isOrWasSubjectOfSomeMembersOf",
"en": "is or was subject of some members of",
"fr": "est ou a été le sujet de certains membres de",
"es": "es o era la matería de algunos miembros de",
"c": "Inverse of 'has or had some members with subject' object property.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithSubject"
},
{
"n": "isOrWasSubordinateTo",
"en": "is or was subordinate to",
"fr": "est ou a été le subalterne de",
"es": "está o estaba subordinado(a) a",
"c": "Inverse of 'has or had subordinate' object property.",
"cm": "RiC-R045i ('is or was subordinate to' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "hasOrHadSubordinate",
"chain": {
"rel": "AgentHierarchicalRelation",
"dir": "ts"
}
},
{
"n": "isOrWasTitleOf",
"en": "is or was title of",
"fr": "est ou a été l’intitulé de",
"es": "es o era título de",
"c": "Connects a Title to a Record Resource, Instantiation or Rule that it designated or designates.",
"cm": "",
"sup": [
"isOrWasNameOf"
],
"dom": [
"Title"
],
"rng": [
"Instantiation",
"RecordResource",
"Rule"
],
"inv": "hasOrHadTitle"
},
{
"n": "isOrWasTypeOf",
"en": "is or was type of",
"fr": "est ou a été le type de",
"es": "es o era lo tipo de",
"c": "Connects a Type to a Thing that it categorizes or categorized.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Type"
],
"rng": [
"Thing"
],
"inv": "hasOrHadType",
"chain": {
"rel": "TypeRelation",
"dir": "st"
}
},
{
"n": "isOrWasTypeOfAllMembersOf",
"en": "is or was type of all members of",
"fr": "est ou a été le type de tous les membres de",
"es": "es o era lo tipo de todos los miembros de",
"c": "Connects a Type and a Record Set whose all present or past Record or Record Part members belong to that Type.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Type"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadAllMembersWithType"
},
{
"n": "isOrWasTypeOfSomeMembersOf",
"en": "is or was type of some members of",
"fr": "est ou a été le type de certains membres de",
"es": "es o era lo tipo de algunos miembros de",
"c": "Connects a Type and a Record Set whose some present or past Record or Record Part members belong to that Type.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Type"
],
"rng": [
"RecordSet"
],
"inv": "hasOrHadSomeMembersWithType"
},
{
"n": "isOrWasUnderAuthorityOf",
"en": "is or was under authority of",
"fr": "est ou a été sous l’autorité de",
"es": "está o estaba bajo control de",
"c": "Inverse of 'has or had authority over' object property.",
"cm": "RiC-R036i ('is or was under authority of' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Agent"
],
"inv": "hasOrHadAuthorityOver",
"chain": {
"rel": "AuthorityRelation",
"dir": "ts"
}
},
{
"n": "isOrganicOrFunctionalProvenanceOf",
"en": "is organic or functional provenance of",
"fr": "est la provenance organique ou fonctionnelle de",
"es": "es procedencia orgánica o funcional de",
"c": "Inverse of 'has organic or functional provenance' object property.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Activity",
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasOrganicOrFunctionalProvenance",
"chain": {
"rel": "OrganicOrFunctionalProvenanceRelation",
"dir": "ts"
}
},
{
"n": "isOrganicProvenanceDateOf",
"en": "is organic provenance date of",
"fr": "est la date de provenance organique de",
"es": "es la fecha de procedencia orgánica de",
"c": "Connects a Date associated with the organic provenance of a Record Resource or Instantiation to that Record Resource or Instantiation.",
"cm": "",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasOrganicProvenanceDate",
"chain": {
"rel": "OrganicProvenanceRelation",
"dir": "ds"
}
},
{
"n": "isOrganicProvenanceOf",
"en": "is organic provenance of",
"fr": "est la provenance organique de",
"es": "es procedencia orgánica de",
"c": "Inverse of 'has organic provenance' object property.",
"cm": "RiC-R026i ('is provenance of' relation)",
"sup": [
"isOrganicOrFunctionalProvenanceOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasOrganicProvenance",
"chain": {
"rel": "OrganicProvenanceRelation",
"dir": "ts"
}
},
{
"n": "isOriginalOf",
"en": "is original of",
"fr": "est l’original de",
"es": "es original de",
"c": "Connects the original version of a Record to a copy or a later version.",
"cm": "RiC-R010 (is original of relation)",
"sup": [
"hasGeneticLinkToRecordResource",
"precedesInTime"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasOriginal"
},
{
"n": "isPartOfTransitive",
"en": "is part of transitive",
"fr": "est une partie de transitif",
"es": "es parte de transitivo",
"c": "Connects a Thing to a Thing of which it is a a constitutive or component part, directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasPartOf"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "hasPartTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isPlaceAssociatedWith",
"en": "is place associated with",
"fr": "est un lieu associé à",
"es": "es lugar asociado con",
"c": "Connects a Place to a Thing with whose existence and lifecycle the Place is associated.",
"cm": "RiC-R074 ('is place associated with' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Place"
],
"rng": [
"Thing"
],
"inv": "isAssociatedWithPlace",
"chain": {
"rel": "PlaceRelation",
"dir": "st"
}
},
{
"n": "isPlaceAssociatedWithAgent",
"en": "is place associated with agent",
"fr": "est un lieu associé à l'agent",
"es": "es lugar asociado con agente",
"c": "Connects a Place to an Agent which is related to that Place.",
"cm": "",
"sup": [
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"Agent"
],
"inv": "isAgentAssociatedWithPlace"
},
{
"n": "isProductionTechniqueTypeOf",
"en": "is production technique type of",
"fr": "est le type de technique de production de",
"es": "es tipo de técnica de producción de",
"c": "Connects a Production Technique Type to an Instantiation whose production technique is categorized by it.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"ProductionTechniqueType"
],
"rng": [
"Instantiation"
],
"inv": "hasProductionTechniqueType"
},
{
"n": "isPublicationDateOf",
"en": "is publication date of",
"fr": "est la date de publication de",
"es": "es fecha de publicación de",
"c": "Connects a Date to a Record Resource that was or will be made public at this Date.",
"cm": "",
"sup": [
"isDateAssociatedWith"
],
"dom": [
"Date"
],
"rng": [
"RecordResource"
],
"inv": "hasPublicationDate"
},
{
"n": "isPublisherOf",
"en": "is publisher of",
"fr": "est l’éditeur de",
"es": "es editor(a) de",
"c": "Connects an Agent to a Record Resource that it published.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Agent"
],
"rng": [
"RecordResource"
],
"inv": "hasPublisher"
},
{
"n": "isReceiverOf",
"en": "is receiver of",
"fr": "reçoit",
"es": "es receptor(a) de",
"c": "Inverse of 'received by' object property.",
"cm": "RiC-R029i ('is receiver of' relation)",
"sup": [
"isAccumulatorOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasReceiver"
},
{
"n": "isRecordResourceAssociatedWithRecordResource",
"en": "is record resource associated with record resource",
"fr": "est une ressource archivistique associée avec la ressource archivistique",
"es": "es recurso documental asociado con",
"c": "Connects two Record Resources. This relation is symmetric.",
"cm": "RiC-R022 ('is record resource associated with record resource' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "RecordResourceToRecordResourceRelation",
"dir": "sym"
}
},
{
"n": "isRecordSetTypeOf",
"en": "is record set type of",
"fr": "est le type d’ensemble d’objets informationnels de",
"es": "es tipo de agrupación documental de",
"c": "Connects a Record Set Type to a Record Set that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"RecordSetType"
],
"rng": [
"RecordSet"
],
"inv": "hasRecordSetType"
},
{
"n": "isRecordStateOf",
"en": "is record state of",
"fr": "est l’état de",
"es": "es estado de documento de",
"c": "Connects a Record State to a Record or Record Part whose state it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"RecordState"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasRecordState"
},
{
"n": "isRelatedTo",
"en": "is related to",
"fr": "est relié à",
"es": "está relacionado con",
"c": "The most generic relation, is related to, connects any Thing to any other Thing. This relation is symmetric.",
"cm": "RiC-R001 ('is related to' relation)",
"sup": [],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "Relation",
"dir": "sym"
}
},
{
"n": "isReplyTo",
"en": "is reply to",
"fr": "est une réponse à",
"es": "es contestación de",
"c": "Inverse of 'has reply' object property.",
"cm": "RiC-R013i ('is reply to' relation)",
"sup": [
"followsInTime",
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"inv": "hasReply"
},
{
"n": "isRepresentationTypeOf",
"en": "is representation type of",
"fr": "est le type de représentation de",
"es": "es tipo de grabación de",
"c": "Connects a Representation Type to an Instantiation that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"RepresentationType"
],
"rng": [
"Instantiation"
],
"inv": "hasRepresentationType"
},
{
"n": "isRepresentedByContentOf",
"en": "is represented by content of",
"fr": "est représenté par le contenu de",
"es": "es representado por el contenido de",
"c": "Inverse of 'has content which represents' object property.",
"cm": "",
"sup": [
"isOrWasSubjectOf"
],
"dom": [
"Thing"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasContentWhichRepresents"
},
{
"n": "isResponsibleForIssuing",
"en": "is responsible for issuing",
"fr": "est chargé de rendre publique",
"es": "es responsable de emisión de",
"c": "Inverse of 'issued by' object property.",
"cm": "RiC-R065i ('is responsible for issuing' relation)",
"sup": [
"isAssociatedWithRule"
],
"dom": [
"Agent"
],
"rng": [
"Rule"
],
"inv": "issuedBy"
},
{
"n": "isRuleAssociatedWith",
"en": "is rule associated with",
"fr": "est une règle associée à",
"es": "es regla asociada con",
"c": "Connects a Rule to a Thing that is associated with the Rule.",
"cm": "RiC-R062 ('is rule associated with' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Rule"
],
"rng": [
"Thing"
],
"inv": "isAssociatedWithRule",
"chain": {
"rel": "RuleRelation",
"dir": "st"
}
},
{
"n": "isSenderOf",
"en": "is sender of",
"fr": "est l’expéditeur de",
"es": "es remitente de",
"c": "Inverse of 'has sender' object property.",
"cm": "RiC-R031i ('is sender of' relation)",
"sup": [
"isOrganicProvenanceOf"
],
"dom": [
"Agent"
],
"rng": [
"Instantiation",
"RecordResource"
],
"inv": "hasSender"
},
{
"n": "isSourceOfInformationOfRecordResource",
"en": "is source of information of Record Resource",
"fr": "est une source d’information de la ressource archivistique",
"es": "es fuente de información de recurso documental",
"c": "Connects a Record Resource to a Record Resource, when the first is used as a source of information for producing the content of the second one.",
"cm": "",
"sup": [
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"inv": "recordResourceHasSourceOfInformation"
},
{
"n": "isSubdivisionOfTransitive",
"en": "is subdivision of transitive",
"fr": "est une subdivision de transitif",
"es": "es subdivisión de transitivo",
"c": "Connects a Group to the Group it is a direct or indirect subdivision of. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasSubdivisionOf",
"isPartOfTransitive",
"isSubordinateToTransitive"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "hasSubdivisionTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isSubeventOfTransitive",
"en": "is subevent of transitive",
"fr": "est un événement constituant de transitif",
"es": "es elemento constitutivo de transitivo",
"c": "Connects an ongoing Event to an Event of which it is a direct or indirect part. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasSubeventOf",
"isPartOfTransitive"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "hasSubeventTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isSubordinateToTransitive",
"en": "is subordinate to transitive",
"fr": "est subalterne de transitif",
"es": "está subordinado(a) a transitivo",
"c": "Connects an Agent to an Agent that is directly or indirectly hierarchically superior. This is a transitive relation.",
"cm": "",
"sup": [
"isOrWasSubordinateTo"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "hasSubordinateTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "isSuccessorOf",
"en": "is successor of",
"fr": "est le successeur de",
"es": "es sucesor(a) de",
"c": "Inverse of 'has successor' object property.",
"cm": "RiC-R016i ('is successor of' relation)",
"sup": [
"followsInTime",
"isAgentAssociatedWithAgent"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "hasSuccessor",
"chain": {
"rel": "AgentTemporalRelation",
"dir": "ts"
}
},
{
"n": "isTitleTypeOf",
"en": "is title type of",
"fr": "est le type de titre de",
"es": "es tipo de título de",
"c": "Connects a Title Type and a Title that it categorizes.",
"cm": "",
"sup": [
"isOrWasTypeOf"
],
"dom": [
"TitleType"
],
"rng": [
"Title"
],
"inv": "hasTitleType"
},
{
"n": "isToUseDateOf",
"en": "is to use date of",
"fr": "est la date jusqu’à laquelle est utilisé",
"es": "es fecha hasta la que se usa",
"c": "Connects a Date to an Appellation, when it is the date till which the Appellation was used.",
"cm": "",
"sup": [
"isEndDateOf"
],
"dom": [
"Date"
],
"rng": [
"Appellation"
],
"inv": "wasUsedToDate"
},
{
"n": "isUnitOfMeasurementOf",
"en": "is unit of measurement of",
"fr": "est l’unité de mesure de",
"es": "es unidad de medida de",
"c": "Inverse of 'has unit of measurement' object property.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"UnitOfMeasurement"
],
"rng": [
"Extent"
],
"inv": "hasUnitOfMeasurement"
},
{
"n": "isWithin",
"en": "is within",
"fr": "est contenu dans",
"es": "está dentro",
"c": "Connects a Date to a Date in which it is contained.",
"cm": "RiC-R085 ('is within' relation)",
"sup": [
"isAssociatedWithDate",
"isDateAssociatedWith",
"isOrWasPartOf"
],
"dom": [
"Date"
],
"rng": [
"Date"
],
"inv": "hasWithin"
},
{
"n": "issuedBy",
"en": "issued by",
"fr": "rendue publique par",
"es": "emitido por",
"c": "Connects a Rule to the Agent that issued or published the Rule.",
"cm": "RiC-R065 ('issued by' relation)",
"sup": [
"isRuleAssociatedWith"
],
"dom": [
"Rule"
],
"rng": [
"Agent"
],
"inv": "isResponsibleForIssuing"
},
{
"n": "knownBy",
"en": "known by",
"fr": "est connue par",
"es": "conocido por",
"c": "Inverse of 'knows of' object property.",
"cm": "RiC-R050i ('known by' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "knowsOf",
"chain": {
"rel": "KnowingOfRelation",
"dir": "ts"
}
},
{
"n": "knows",
"en": "knows",
"fr": "connaît",
"es": "conoce a",
"c": "Connects two Persons that directly know each other during their existence. This relation is symmetric.",
"cm": "RiC-R051 ('knows' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"chr": [
"SymmetricProperty"
],
"chain": {
"rel": "KnowingRelation",
"dir": "sym"
}
},
{
"n": "knowsOf",
"en": "knows of",
"fr": "a connaissance de la personne",
"es": "conoce indirectamente a",
"c": "Connects a Person to another Person they have some knowledge of through time or space.",
"cm": "RiC-R050 ('knows of' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Person"
],
"rng": [
"Person"
],
"inv": "knownBy",
"chain": {
"rel": "KnowingOfRelation",
"dir": "st"
}
},
{
"n": "leadershipWithPosition",
"en": "leadership with position",
"fr": "relation de direction dans le cadre du poste",
"es": "liderazgo en puesto",
"c": "Connects a Leadership Relation to the Position occupied by the leading Person.",
"cm": "",
"sup": [
"relationHasContext"
],
"dom": [
"LeadershipRelation"
],
"rng": [
"Position"
],
"inv": "positionIsContextOfLeadershipRelation"
},
{
"n": "membershipWithPosition",
"en": "membership with position",
"fr": "relation d’appartenance dans le cadre du poste",
"es": "membresía en puesto",
"c": "Connects a Membership Relation to the Position occupied by the member Person(s).",
"cm": "",
"sup": [
"relationHasContext"
],
"dom": [
"MembershipRelation"
],
"rng": [
"Position"
],
"inv": "positionIsContextOfMembershipRelation"
},
{
"n": "migratedFrom",
"en": "migrated from",
"fr": "a été produite par migration de",
"es": "migrado desde",
"c": "Inverse of 'migrated into' object property.",
"cm": "RiC-R015i ('migrated from' relation)",
"sup": [
"isOrWasDerivedFromInstantiation"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "migratedInto",
"chain": {
"rel": "MigrationRelation",
"dir": "ts"
}
},
{
"n": "migratedInto",
"en": "migrated into",
"fr": "a été migrée vers",
"es": "migrado a",
"c": "Connects an Instantiation to a version it has been migrated into.",
"cm": "RiC-R015 ('migrated into' relation)",
"sup": [
"hasOrHadDerivedInstantiation"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "migratedFrom",
"chain": {
"rel": "MigrationRelation",
"dir": "st"
}
},
{
"n": "occupiesOrOccupied",
"en": "occupies or occupied",
"fr": "occupe ou a occupé",
"es": "ocupa u ocupaba",
"c": "Connects a Person to a Position they occupy or occupied.",
"cm": "RiC-R054 ('occupies or occupied' relation)",
"sup": [
"isAgentAssociatedWithAgent"
],
"dom": [
"Person"
],
"rng": [
"Position"
],
"inv": "isOrWasOccupiedBy",
"chain": {
"rel": "PositionHoldingRelation",
"dir": "st"
}
},
{
"n": "occurredAtDate",
"en": "occurred at date",
"fr": "a pour date d'occurrence",
"es": "tiene como fecha de ocurrencia",
"c": "Inverse of 'is date of occurrence of' object property.",
"cm": "RiC-R084i ('occurred at date' relation)",
"sup": [
"isAssociatedWithDate",
"isEventAssociatedWith"
],
"dom": [
"Event"
],
"rng": [
"Date"
],
"inv": "isDateOfOccurrenceOf"
},
{
"n": "overlapsOrOverlapped",
"en": "overlaps or overlapped",
"fr": "chevauche ou a chevauché",
"es": "se superpone o superponía con",
"c": "Connects two Places that geographically overlap or overlapped. This relation is symmetric.",
"cm": "RiC-R078 ('overlaps or overlapped' relation)",
"sup": [
"isAssociatedWithPlace",
"isPlaceAssociatedWith"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"chr": [
"SymmetricProperty"
]
},
{
"n": "performsOrPerformed",
"en": "performs or performed",
"fr": "exerce ou a exercé",
"es": "desarrolla o desarrollaba",
"c": "Inverse of 'is or was performed by' object property.",
"cm": "RiC-R060i ('performs or performed' relation)",
"sup": [
"isOrWasParticipantIn"
],
"dom": [
"Agent"
],
"rng": [
"Activity"
],
"inv": "isOrWasPerformedBy",
"chain": {
"rel": "PerformanceRelation",
"dir": "ts"
}
},
{
"n": "positionIsContextOfLeadershipRelation",
"en": "position is context of leadership relation",
"fr": "poste est le contexte de la relation de direction",
"es": "puesto es contexto de relación de liderazgo",
"c": "Connects a Position to a Leadership Relation (the leading Person occupies that Position).",
"cm": "",
"sup": [
"thingIsContextOfRelation"
],
"dom": [
"Position"
],
"rng": [
"LeadershipRelation"
],
"inv": "leadershipWithPosition"
},
{
"n": "positionIsContextOfMembershipRelation",
"en": "position is context of membership relation",
"fr": "poste est le contexte de la relation d'appartenance",
"es": "puesto es contexto de relación de membresía",
"c": "Connects a Position to a Membership Relation (the member Person occupies that Position).",
"cm": "",
"sup": [
"thingIsContextOfRelation"
],
"dom": [
"Position"
],
"rng": [
"MembershipRelation"
],
"inv": "membershipWithPosition"
},
{
"n": "precededInSequence",
"en": "preceded in sequence",
"fr": "a précédé dans la séquence",
"es": "precedía secuencialmente a",
"c": "Connects a Thing to a Thing that followed it in some sequence (not necessarily defined or characterised chronologically) in the past.",
"cm": "",
"sup": [
"precedesOrPreceded"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "followedInSequence"
},
{
"n": "precedesInSequenceTransitive",
"en": "precedes in sequence transitive",
"fr": "précède dans la séquence transitif",
"es": "precede secuencialmente a transitivo",
"c": "Connects a Thing to a Thing that follows it directly or indirectly in some sequence (not necessarily defined or characterised chronologically). This is a transitive relation.",
"cm": "",
"sup": [
"precedesOrPreceded"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "followsInSequenceTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "precedesInTime",
"en": "precedes in time",
"fr": "précède dans le temps",
"es": "precede en el tiempo a",
"c": "Connects a Thing to a Thing that follows it in chronological order. This is a transitive relation.",
"cm": "RiC-R009 ('precedes in time' relation)",
"sup": [
"precedesOrPreceded"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "followsInTime",
"chr": [
"TransitiveProperty"
],
"chain": {
"rel": "TemporalRelation",
"dir": "st"
}
},
{
"n": "precedesOrPreceded",
"en": "precedes or preceded",
"fr": "précède ou a précédé",
"es": "precede o precedía secuencialmente a",
"c": "Connects a Thing to a Thing that follows or followed it in some sequence.",
"cm": "RiC-R008 ('precedes or preceded' relation)",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "followsOrFollowed",
"chain": {
"rel": "SequentialRelation",
"dir": "st"
}
},
{
"n": "precedesProxyInSequence",
"en": "precedes proxy in sequence",
"fr": "précède le proxy dans la séquence",
"es": "precede el proxy en la secuencia",
"c": "Connects a Record Resource to a Proxy of a Record Resource that it precedes directly or indirectly in some sequence (not necessarily defined or characterised chronologically).",
"cm": "",
"sup": [
"precedesInSequenceTransitive"
],
"dom": [
"RecordResource"
],
"rng": [
"Proxy"
],
"inv": "proxyFollowsInSequence"
},
{
"n": "proxyDirectlyFollowsInSequence",
"en": "proxy directly follows in sequence",
"fr": "proxy suit directement dans la séquence",
"es": "proxy sigue directamente en la secuencia",
"c": "Inverse of 'directly precedes proxy in sequence' object property.",
"cm": "",
"sup": [
"directlyFollowsInSequence",
"proxyFollowsInSequence"
],
"dom": [
"Proxy"
],
"rng": [
"RecordResource"
],
"inv": "directlyPrecedesProxyInSequence"
},
{
"n": "proxyDirectlyFollowsProxyInSequence",
"en": "proxy directly follows proxy in sequence",
"fr": "proxy suit directement le proxy dans la séquence",
"es": "proxy sigue directamente el proxy en la secuencia",
"c": "Inverse of 'proxy directly precedes proxy in sequence' object property.",
"cm": "",
"sup": [
"directlyFollowsInSequence",
"proxyFollowsProxyInSequenceTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyDirectlyPrecedesProxyInSequence"
},
{
"n": "proxyDirectlyIncludes",
"en": "proxy directly includes",
"fr": "proxy inclut directement",
"es": "proxy incluye directamente",
"c": "Inverse of 'is directly included in proxy' object property.",
"cm": "",
"sup": [
"hasDirectPart",
"proxyIncludes"
],
"dom": [
"Proxy"
],
"rng": [
"Record",
"RecordSet"
],
"inv": "isDirectlyIncludedInProxy"
},
{
"n": "proxyDirectlyIncludesProxy",
"en": "proxy directly includes proxy",
"fr": "proxy inclut directement le proxy",
"es": "proxy incluye directamente el proxy",
"c": "Inverse of 'proxy is directly included in' object property.",
"cm": "",
"sup": [
"hasDirectPart",
"proxyIncludesProxyTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyIsDirectlyIncludedInProxy"
},
{
"n": "proxyDirectlyPrecedesInSequence",
"en": "proxy directly precedes in sequence",
"fr": "proxy précède directement dans la séquence",
"es": "proxy precede directamente en la secuencia",
"c": "Connects a Proxy of a Record Resource to a Record Resource which it precedes directly in some sequence (not necessarily defined or characterised chronologically).",
"cm": "",
"sup": [
"directlyPrecedesInSequence",
"proxyPrecedesInSequence"
],
"dom": [
"Proxy"
],
"rng": [
"RecordResource"
],
"inv": "directlyFollowsProxyInSequence"
},
{
"n": "proxyDirectlyPrecedesProxyInSequence",
"en": "proxy directly precedes proxy in sequence",
"fr": "proxy précède directement le proxy dans la séquence",
"es": "proxy precede directamente el proxy en la secuencia",
"c": "Connects a Proxy of a Record Resource to a Proxy of another Record Resource that it precedes directly in some sequence (not necessarily defined or characterised chronologically).",
"cm": "",
"sup": [
"directlyPrecedesInSequence",
"proxyPrecedesProxyInSequenceTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyDirectlyFollowsProxyInSequence"
},
{
"n": "proxyFollowsInSequence",
"en": "proxy follows in sequence",
"fr": "proxy suit dans la séquence",
"es": "proxy sigue en la secuencia",
"c": "Inverse of 'precedes proxy in sequence' object property.",
"cm": "",
"sup": [
"followsInSequenceTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"RecordResource"
],
"inv": "precedesProxyInSequence"
},
{
"n": "proxyFollowsProxyInSequenceTransitive",
"en": "proxy follows proxy in sequence transitive",
"fr": "proxy suit le proxy dans la séquence transitif",
"es": "proxy sigue el proxy en la secuencia transitivo",
"c": "Inverse of 'proxy recedes proxy in sequence transitive' object property.",
"cm": "",
"sup": [
"followsInSequenceTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyPrecedesProxyInSequenceTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "proxyFor",
"en": "proxy for",
"fr": "proxy pour",
"es": "es proxy para",
"c": "Connects a Proxy to the Record Resource it stands for in the context of a specific Record Resource.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Proxy"
],
"rng": [
"RecordResource"
],
"inv": "hasProxy"
},
{
"n": "proxyHasConstituent",
"en": "proxy has constituent",
"fr": "proxy a pour constituant",
"es": "proxy tiene como elemento constitutivo",
"c": "Inverse of 'is constituent of proxy' object property.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isConstituentOfProxy"
},
{
"n": "proxyHasConstituentProxyTransitive",
"en": "proxy has constituent proxy transitive",
"fr": "proxy a pour constituant le proxy (transitif)",
"es": "proxy tiene como elemento constitutivo el proxy (transitivo)",
"c": "Inverse of 'proxy is constituent of proxy transitive' object property. This is a transitive relation.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyIsConstituentOfProxyTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "proxyHasDirectConstituent",
"en": "proxy has direct constituent",
"fr": "proxy a pour constituant direct",
"es": "proxy tiene como directo elemento constitutivo",
"c": "Inverse of 'is direct constituent of proxy' object property.",
"cm": "",
"sup": [
"hasDirectPart",
"proxyHasConstituent"
],
"dom": [
"Proxy"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "isDirectConstituentOfProxy"
},
{
"n": "proxyHasDirectConstituentProxy",
"en": "proxy has direct constituent proxy",
"fr": "proxy a pour constituant direct le proxy",
"es": "proxy tiene como directo elemento constitutivo el proxy",
"c": "Inverse of 'proxy is direct constituent of' object property.",
"cm": "",
"sup": [
"hasDirectPart",
"proxyHasConstituentProxyTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyIsDirectConstituentOfProxy"
},
{
"n": "proxyIn",
"en": "proxy in",
"fr": "proxy dans",
"es": "es proxy en",
"c": "Connects a Proxy to the Record Resource in which it stands for (represents) another Record Resource.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Proxy"
],
"rng": [
"RecordResource"
]
},
{
"n": "proxyInRecord",
"en": "proxy in record",
"fr": "proxy dans l’objet informationnel",
"es": "proxy en el documento",
"c": "Connects a Proxy to a Record in which it stands for (represents) a Record Part or another Record.",
"cm": "",
"sup": [
"proxyIn"
],
"dom": [
"Proxy"
],
"rng": [
"Record"
]
},
{
"n": "proxyInRecordSet",
"en": "proxy in record set",
"fr": "proxy dans l’ensemble d’objets informationnels",
"es": "proxy en la agrupación documental",
"c": "Connects a Proxy to a Record Set in which it stands for (represents) a Record or another Record Set.",
"cm": "",
"sup": [
"proxyIn"
],
"dom": [
"Proxy"
],
"rng": [
"RecordSet"
]
},
{
"n": "proxyIncludes",
"en": "proxy includes",
"fr": "proxy inclut",
"es": "proxy incluye",
"c": "Inverse of 'is included in proxy' object property.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Record",
"RecordSet"
],
"inv": "isIncludedInProxy"
},
{
"n": "proxyIncludesProxyTransitive",
"en": "proxy includes proxy transitive",
"fr": "proxy inclut le proxy (transitif)",
"es": "proxy incluye el proxy (transitivo)",
"c": "Inverse of 'proxy is included in proxy transitive' object property. This is a transitive relation.",
"cm": "",
"sup": [
"hasPartTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyIsIncludedInProxyTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "proxyIsConstituentOf",
"en": "proxy is constituent of",
"fr": "proxy est un constituant de",
"es": "proxy es un elemento constitutivo de",
"c": "Connects a Proxy of a Record or Record Part to a Record or Record Part which it is a constituent of, directly or indirectly.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasConstituentProxy"
},
{
"n": "proxyIsConstituentOfProxyTransitive",
"en": "proxy is constituent of proxy transitive",
"fr": "proxy est un constituant du proxy (transitif)",
"es": "proxy es elemento constitutivo del proxy (transitivo)",
"c": "Connects a Proxy of a Record or Record Part to a Proxy of another Record or Record Part which it is a constituent of, directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyHasConstituentProxyTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "proxyIsDirectConstituentOf",
"en": "proxy is direct constituent of",
"fr": "proxy est un constituant direct de",
"es": "proxy es elemento constitutivo directo de",
"c": "Connects a Proxy of a Record or Record Part to another Record or Record Part which the first is a direct constituent of.",
"cm": "",
"sup": [
"isDirectPartOf",
"proxyIsConstituentOf"
],
"dom": [
"Proxy"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hasDirectConstituentProxy"
},
{
"n": "proxyIsDirectConstituentOfProxy",
"en": "proxy is direct constituent of proxy",
"fr": "proxy est un constituant direct du proxy",
"es": "proxy es elemento constitutivo directo del proxy",
"c": "Connects a Proxy of a Record or Record Part to a Proxy of another Record or Record Part of which the first is a direct constituent.",
"cm": "",
"sup": [
"isDirectPartOf",
"proxyIsConstituentOfProxyTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyHasDirectConstituentProxy"
},
{
"n": "proxyIsDirectlyIncludedIn",
"en": "proxy is directly included in",
"fr": "proxy est directement inclus dans",
"es": "proxy está directamente incluido en",
"c": "Connects a Proxy of a Record or Record Set to another Record Set which the first is directly included in.",
"cm": "",
"sup": [
"isDirectPartOf",
"proxyIsIncludedIn"
],
"dom": [
"Proxy"
],
"rng": [
"RecordSet"
],
"inv": "directlyIncludesProxy"
},
{
"n": "proxyIsDirectlyIncludedInProxy",
"en": "proxy is directly included in proxy",
"fr": "proxy est directement inclus dans le proxy",
"es": "proxy está directamente incluido en el proxy",
"c": "Connects a Proxy of a Record or Record Set to a Proxy of a Record Set which it is directly included in.",
"cm": "",
"sup": [
"isDirectPartOf",
"proxyIsIncludedInProxyTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyDirectlyIncludesProxy"
},
{
"n": "proxyIsIncludedIn",
"en": "proxy is included in",
"fr": "proxy est inclus dans",
"es": "proxy está incluido en",
"c": "Connects a Proxy of a Record or Record Set to a Record Set which it is included in, directly or indirectly.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"RecordSet"
],
"inv": "includesProxy"
},
{
"n": "proxyIsIncludedInProxyTransitive",
"en": "proxy is included in proxy transitive",
"fr": "proxy est inclus dans le proxy (transitif)",
"es": "proxy está incluido en el proxy (transitivo)",
"c": "Connects a Proxy of a Record or Record Set to a Proxy of a Record Set which it is included in, directly or indirectly. This is a transitive relation.",
"cm": "",
"sup": [
"isPartOfTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyIncludesProxyTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "proxyPrecedesInSequence",
"en": "proxy precedes in sequence",
"fr": "proxy précède dans la séquence",
"es": "proxy precede en la secuencia",
"c": "Connects a Proxy of a Record Resource to a Record Resource which the first precedes directly or indirectly in some sequence (not necessarily defined or characterised chronologically).",
"cm": "",
"sup": [
"precedesInSequenceTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"RecordResource"
],
"inv": "followsProxyInSequence"
},
{
"n": "proxyPrecedesProxyInSequenceTransitive",
"en": "proxy precedes proxy in sequence transitive",
"fr": "proxy précède le proxy dans la séquence (transitif)",
"es": "proxy precede el proxy en la secuencia (transitivo)",
"c": "Connects a Proxy of a Record Resource to a Proxy of another Record Resource which directly or indirectly follows the first in some sequence (not necessarily defined or characterised chronologically). This is a transitive relation.",
"cm": "",
"sup": [
"precedesInSequenceTransitive"
],
"dom": [
"Proxy"
],
"rng": [
"Proxy"
],
"inv": "proxyFollowsProxyInSequenceTransitive",
"chr": [
"TransitiveProperty"
]
},
{
"n": "recordResourceHasSourceOfInformation",
"en": "Record Resource has source of information",
"fr": "est une ressource archivistique qui a pour source d’information",
"es": "recurso documental tiene como fuente de información",
"c": "Connects a Record Resource to a Record Resource, when the second one is used as a source of information for producing the content of the first one.",
"cm": "",
"sup": [
"isRecordResourceAssociatedWithRecordResource"
],
"dom": [
"RecordResource"
],
"rng": [
"RecordResource"
],
"inv": "isSourceOfInformationOfRecordResource"
},
{
"n": "regulatesOrRegulated",
"en": "regulates or regulated",
"fr": "régule ou a régulé",
"es": "regula o regulaba",
"c": "Connects a Rule to a Thing that it regulates or regulated.",
"cm": "RiC-R063 ('regulates or regulated' relation)",
"sup": [
"isRuleAssociatedWith"
],
"dom": [
"Rule"
],
"rng": [
"Thing"
],
"inv": "isOrWasRegulatedBy"
},
{
"n": "relationConnects",
"en": "relation connects",
"fr": "relation connecte",
"es": "relación conecta",
"c": "Connects an n-ary Relation to any of the Things involved.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Relation"
],
"rng": [
"Thing"
],
"inv": "thingIsConnectedToRelation"
},
{
"n": "relationHasContext",
"en": "relation has context",
"fr": "relation a pour contexte",
"es": "relación tiene como contexto",
"c": "Connects an n-ary Relation to a Thing that is a secondary, contextual entity during the existence of the Relation.",
"cm": "",
"sup": [
"relationConnects"
],
"dom": [
"Relation"
],
"rng": [
"Thing"
],
"inv": "thingIsContextOfRelation"
},
{
"n": "relationHasDate",
"en": "relation has date",
"fr": "relation a pour date",
"es": "relación tiene como fecha",
"c": "Connects an n-ary Relation to a Date.",
"cm": "",
"sup": [
"isAssociatedWithDate",
"relationHasContext"
],
"dom": [
"Relation"
],
"rng": [
"Date"
],
"inv": "isDateAssociatedWithRelation"
},
{
"n": "relationHasSource",
"en": "relation has source",
"fr": "relation a pour source",
"es": "relación tiene como fuente",
"c": "Connects an n-ary Relation to a Thing that is its source.",
"cm": "",
"sup": [
"relationConnects"
],
"dom": [
"Relation"
],
"rng": [
"Thing"
],
"inv": "thingIsSourceOfRelation"
},
{
"n": "relationHasTarget",
"en": "relation has target",
"fr": "relation a pour cible",
"es": "relación tiene como objetivo",
"c": "Connects an n-ary Relation to a Thing that is its target.",
"cm": "",
"sup": [
"relationConnects"
],
"dom": [
"Relation"
],
"rng": [
"Thing"
],
"inv": "thingIsTargetOfRelation"
},
{
"n": "resultedFromTheMergerOf",
"en": "resulted from the merger of",
"fr": "résulte de la fusion de",
"es": "resultado de la fusión de",
"c": "Inverse of 'was merged into' object property.",
"cm": "",
"sup": [
"isSuccessorOf"
],
"dom": [
"CorporateBody"
],
"rng": [
"CorporateBody"
],
"inv": "wasMergedInto"
},
{
"n": "resultedFromTheSplitOf",
"en": "resulted from the split of",
"fr": "résulte de la séparation de",
"es": "resultado de la separación de",
"c": "Inverse of 'was split into' object property.",
"cm": "",
"sup": [
"isSuccessorOf"
],
"dom": [
"CorporateBody"
],
"rng": [
"CorporateBody"
],
"inv": "wasSplitInto"
},
{
"n": "resultsOrResultedFrom",
"en": "results or resulted from",
"fr": "résulte ou a résulté de",
"es": "resulta o resultaba",
"c": "Inverse of 'results or resulted in' object property.",
"cm": "RiC-R061i ('results or resulted from' relation)",
"sup": [
"isAssociatedWithEvent"
],
"dom": [
"Thing"
],
"rng": [
"Event"
],
"inv": "resultsOrResultedIn"
},
{
"n": "resultsOrResultedIn",
"en": "results or resulted in",
"fr": "a ou a eu pour résultat",
"es": "tiene o tenía como resultado a",
"c": "Connects an Event to a Thing that results or resulted from the Event.",
"cm": "RiC-R061 ('results or resulted in' relation)",
"sup": [
"isEventAssociatedWith"
],
"dom": [
"Event"
],
"rng": [
"Thing"
],
"inv": "resultsOrResultedFrom"
},
{
"n": "roleIsContextOfCreationRelation",
"en": "role is context of creation relation",
"fr": "rôle est le contexte de la relation de création",
"es": "rol es contexto de relación de creación",
"c": "Connects a Role Type to a Creation Relation (this Role Type being the specific role played by the creating Person in the context of this Relation).",
"cm": "",
"sup": [
"thingIsContextOfRelation"
],
"dom": [
"RoleType"
],
"rng": [
"CreationRelation"
],
"inv": "creationWithRole"
},
{
"n": "studiesOrStudiedAt",
"en": "studies or studied at",
"fr": "étudie ou a étudié à",
"es": "estudia o estudió en",
"c": "Connects a Person to an educational institution at which they studied or study. Both 'institution' and 'at' can be interpreted broadly.",
"cm": "",
"sup": [
"isOrWasMemberOf"
],
"dom": [
"Person"
],
"rng": [
"Group"
],
"inv": "isOrWasAttendedByStudent",
"chain": {
"rel": "StudyAtRelation",
"dir": "ts"
}
},
{
"n": "thingIsConnectedToRelation",
"en": "thing is connected to relation",
"fr": "chose est connectée à la relation",
"es": "cosa está conectada con relación",
"c": "Connects a Thing to an n-ary Relation.",
"cm": "",
"sup": [
"isRelatedTo"
],
"dom": [
"Thing"
],
"rng": [
"Relation"
],
"inv": "relationConnects"
},
{
"n": "thingIsContextOfRelation",
"en": "thing is context of relation",
"fr": "chose est le contexte de la relation",
"es": "cosa es contexto de relación",
"c": "Connects a Thing (that is a secondary, contextual entity during the existence of the Relation) to an n-ary Relation.",
"cm": "",
"sup": [
"thingIsConnectedToRelation"
],
"dom": [
"Thing"
],
"rng": [
"Relation"
],
"inv": "relationHasContext"
},
{
"n": "thingIsSourceOfRelation",
"en": "thing is source of relation",
"fr": "chose est la source de la relation",
"es": "cosa es fuente de relación",
"c": "Connects a Thing (that is the source of a Relation) to a Relation.",
"cm": "",
"sup": [
"thingIsConnectedToRelation"
],
"dom": [
"Thing"
],
"rng": [
"Relation"
],
"inv": "relationHasSource"
},
{
"n": "thingIsTargetOfRelation",
"en": "thing is target of relation",
"fr": "chose est la cible de la relation",
"es": "cosa es objetivo de relación",
"c": "Connects a Thing (that is the target of a Relation) to an n-ary Relation.",
"cm": "",
"sup": [
"thingIsConnectedToRelation"
],
"dom": [
"Thing"
],
"rng": [
"Relation"
],
"inv": "relationHasTarget"
},
{
"n": "wasComponentOf",
"en": "was component of",
"fr": "a été le composant de",
"es": "era componente de",
"c": "Connects an Instantiation to another Instantiation of which it was a component in the past.",
"cm": "",
"sup": [
"isOrWasComponentOf",
"wasPartOf"
],
"dom": [
"Instantiation"
],
"rng": [
"Instantiation"
],
"inv": "hadComponent"
},
{
"n": "wasConstituentOf",
"en": "was constituent of",
"fr": "a été un constituant de",
"es": "era elemento constitutivo de",
"c": "Connects a Record or Record Part to another Record or Record Part of which it was a constituent in the past.",
"cm": "",
"sup": [
"isOrWasConstituentOf",
"wasPartOf"
],
"dom": [
"Record",
"RecordPart"
],
"rng": [
"Record",
"RecordPart"
],
"inv": "hadConstituent"
},
{
"n": "wasContainedBy",
"en": "was contained by",
"fr": "a été contenu par",
"es": "estaba contenido en",
"c": "Connects a Place to a Place within which it was contained.",
"cm": "",
"sup": [
"isOrWasContainedBy",
"wasPartOf"
],
"dom": [
"Place"
],
"rng": [
"Place"
],
"inv": "contained"
},
{
"n": "wasIncludedIn",
"en": "was included in",
"fr": "a été inclus dans",
"es": "estaba incluido en",
"c": "Connects a Record to a Record or Record Set in which it was included in the past.",
"cm": "",
"sup": [
"isOrWasIncludedIn",
"wasPartOf"
],
"dom": [
"Record",
"RecordSet"
],
"rng": [
"RecordSet"
],
"inv": "included"
},
{
"n": "wasLastUpdatedAtDate",
"en": "was last updated at date",
"fr": "a pour date de dernière mise à jour",
"es": "fue actualizado por última vez en fecha",
"c": "Connects a Thing to the Date when it was last modified.",
"cm": "",
"sup": [
"hasModificationDate"
],
"dom": [
"Thing"
],
"rng": [
"Date"
],
"inv": "isLastUpdateDateOf"
},
{
"n": "wasMergedInto",
"en": "was merged into",
"fr": "a été fusionné dans",
"es": "se fusionó en",
"c": "Connects a Corporate Body to another Corporate Body that is the result of a merger of the previous one with one to many other corporate bodies.",
"cm": "",
"sup": [
"hasSuccessor"
],
"dom": [
"CorporateBody"
],
"rng": [
"CorporateBody"
],
"inv": "resultedFromTheMergerOf"
},
{
"n": "wasPartOf",
"en": "was part of",
"fr": "a fait partie de",
"es": "era parte de",
"c": "Connects a Thing to a Thing of which it was a constitutive or component part in the past.",
"cm": "",
"sup": [
"isOrWasPartOf"
],
"dom": [
"Thing"
],
"rng": [
"Thing"
],
"inv": "hadPart"
},
{
"n": "wasSplitInto",
"en": "was split into",
"fr": "a été séparé en",
"es": "se separó en",
"c": "Connects a Corporate Body to one of the Corporate Bodies that results from the split of the previous one into two to many corporate bodies.",
"cm": "",
"sup": [
"hasSuccessor"
],
"dom": [
"CorporateBody"
],
"rng": [
"CorporateBody"
],
"inv": "resultedFromTheSplitOf"
},
{
"n": "wasSubdivisionOf",
"en": "was subdivision of",
"fr": "a été une subdivision de",
"es": "era subdivisión de",
"c": "Connects a subdivision to the Group it was a part of in the past.",
"cm": "",
"sup": [
"isOrWasSubdivisionOf",
"wasPartOf",
"wasSubordinateTo"
],
"dom": [
"Group"
],
"rng": [
"Group"
],
"inv": "hadSubdivision"
},
{
"n": "wasSubeventOf",
"en": "was subevent of",
"fr": "a été un événement constitutif de l'événement",
"es": "era parte de evento de",
"c": "Connects a past Event to the broader Event of which it was a part.",
"cm": "",
"sup": [
"isOrWasSubeventOf",
"wasPartOf"
],
"dom": [
"Event"
],
"rng": [
"Event"
],
"inv": "hadSubevent"
},
{
"n": "wasSubordinateTo",
"en": "was subordinate to",
"fr": "a été subalterne de",
"es": "estaba subordinado(a) a",
"c": "Connects an Agent to an Agent that was hierarchically superior in the past.",
"cm": "",
"sup": [
"isOrWasSubordinateTo"
],
"dom": [
"Agent"
],
"rng": [
"Agent"
],
"inv": "hadSubordinate"
},
{
"n": "wasUsedFromDate",
"en": "was used from date",
"fr": "a été utilisé à partir de la date",
"es": "fue usado desde",
"c": "Connects an Appellation to the Date from which it was used.",
"cm": "",
"sup": [
"hasBeginningDate"
],
"dom": [
"Appellation"
],
"rng": [
"Date"
],
"inv": "isFromUseDateOf"
},
{
"n": "wasUsedToDate",
"en": "was used to date",
"fr": "a été utilisé jusqu’à la date",
"es": "fue usado hasta",
"c": "Connects an Appellation to the Date till when it was used.",
"cm": "",
"sup": [
"hasEndDate"
],
"dom": [
"Appellation"
],
"rng": [
"Date"
],
"inv": "isToUseDateOf"
}
];
