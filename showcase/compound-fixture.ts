// Portable component families shared by the two authoring hosts.
export const compoundFamilies = [
 {
  "type": "Tabs",
  "blocks": [
   {
    "type": "Tabs",
    "props": {
     "id": "488d8b4d-8e72-46fd-a336-f7fe0f08da2f",
     "defaultActiveKey": "",
     "variant": "tabs",
     "fill": false,
     "justify": false
    }
   },
   {
    "type": "Tab",
    "props": {
     "id": "be56d5d1-60a7-4f21-aab8-33fd14627094",
     "parentId": "488d8b4d-8e72-46fd-a336-f7fe0f08da2f",
     "eventKey": "be56d5d1-60a7-4f21-aab8-33fd14627094",
     "title": "Tab",
     "disabled": false
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "5fb7cfad-2a5a-4402-a9d9-5c1d2b68149a",
     "parentId": "be56d5d1-60a7-4f21-aab8-33fd14627094",
     "text": "Tabs body 1",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "Tab",
    "props": {
     "id": "657173b0-88bd-4ebc-b0be-e178a781fac2",
     "parentId": "488d8b4d-8e72-46fd-a336-f7fe0f08da2f",
     "eventKey": "657173b0-88bd-4ebc-b0be-e178a781fac2",
     "title": "Tab",
     "disabled": false
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "32c007bb-4137-44cd-8c69-66555e8110f1",
     "parentId": "657173b0-88bd-4ebc-b0be-e178a781fac2",
     "text": "Tabs body 2",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "TabContainer",
  "blocks": [
   {
    "type": "TabContainer",
    "props": {
     "id": "f31d8c98-0d22-4844-8348-6f52ba26609a",
     "defaultActiveKey": "home"
    }
   },
   {
    "type": "Nav",
    "props": {
     "id": "2fb4dfd0-9aa5-47e0-bf89-761032a0c0f5",
     "parentId": "f31d8c98-0d22-4844-8348-6f52ba26609a",
     "navbar": false,
     "vertical": false,
     "variant": "tabs"
    }
   },
   {
    "type": "TabContent",
    "props": {
     "id": "c5a3ab1b-a997-46a0-a538-6f1fab98e2f6",
     "parentId": "f31d8c98-0d22-4844-8348-6f52ba26609a"
    }
   },
   {
    "type": "NavLink",
    "props": {
     "id": "cb46be88-fe6d-45cf-b0fb-3c20ab4a72fc",
     "parentId": "2fb4dfd0-9aa5-47e0-bf89-761032a0c0f5",
     "text": "home",
     "href": "#",
     "active": false,
     "disabled": false,
     "eventKey": "home"
    }
   },
   {
    "type": "TabPane",
    "props": {
     "id": "37f565b5-86c5-4fbd-be86-81c4a3b107ef",
     "parentId": "c5a3ab1b-a997-46a0-a538-6f1fab98e2f6",
     "eventKey": "home"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "13c65965-fd57-4228-a2f1-4f8061e2a8a2",
     "parentId": "37f565b5-86c5-4fbd-be86-81c4a3b107ef",
     "text": "TabContainer body 1",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "NavLink",
    "props": {
     "id": "07438fdf-3ec4-4118-a217-cab7f06803d2",
     "parentId": "2fb4dfd0-9aa5-47e0-bf89-761032a0c0f5",
     "text": "profile",
     "href": "#",
     "active": false,
     "disabled": false,
     "eventKey": "profile"
    }
   },
   {
    "type": "TabPane",
    "props": {
     "id": "7ffe0d63-f235-4103-a02d-5a67a9849d54",
     "parentId": "c5a3ab1b-a997-46a0-a538-6f1fab98e2f6",
     "eventKey": "profile"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "904d0c02-fd0f-4e9a-a405-f5310d3c8edf",
     "parentId": "7ffe0d63-f235-4103-a02d-5a67a9849d54",
     "text": "TabContainer body 2",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Accordion",
  "blocks": [
   {
    "type": "Accordion",
    "props": {
     "id": "c15afae2-d062-4386-b427-a42b34348512",
     "alwaysOpen": false,
     "flush": false,
     "defaultActiveKey": ""
    }
   },
   {
    "type": "AccordionItem",
    "props": {
     "id": "778e11c9-a683-4131-8ec8-a6e5e044c7fb",
     "parentId": "c15afae2-d062-4386-b427-a42b34348512",
     "eventKey": "778e11c9-a683-4131-8ec8-a6e5e044c7fb",
     "title": "Section"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "49cd32dd-2381-4b78-908b-4353bc27dd8b",
     "parentId": "778e11c9-a683-4131-8ec8-a6e5e044c7fb",
     "text": "Accordion body 1",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "AccordionItem",
    "props": {
     "id": "d8725e44-862f-4622-8729-72d08e4114b8",
     "parentId": "c15afae2-d062-4386-b427-a42b34348512",
     "eventKey": "d8725e44-862f-4622-8729-72d08e4114b8",
     "title": "Section"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "0af3173c-dce2-4c35-a253-2e72ce979193",
     "parentId": "d8725e44-862f-4622-8729-72d08e4114b8",
     "text": "Accordion body 2",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Dropdown",
  "blocks": [
   {
    "type": "Dropdown",
    "props": {
     "id": "8da070c9-0d63-4f43-a844-67e0447a3471",
     "text": "Options",
     "variant": "secondary"
    }
   },
   {
    "type": "DropdownItem",
    "props": {
     "id": "846072db-794d-4cee-b274-19391e56636e",
     "parentId": "8da070c9-0d63-4f43-a844-67e0447a3471",
     "text": "Option",
     "variant": "primary",
     "outline": false,
     "disabled": false,
     "action": "none",
     "newWindow": false
    }
   }
  ]
 },
 {
  "type": "Navbar",
  "blocks": [
   {
    "type": "Navbar",
    "props": {
     "id": "13408664-bc67-4b94-bd54-2b38925556eb",
     "expand": "lg"
    }
   },
   {
    "type": "NavbarBrand",
    "props": {
     "id": "64237a6c-787e-4d5a-a90f-87ccd9dcd1f1",
     "parentId": "13408664-bc67-4b94-bd54-2b38925556eb",
     "text": "Navbar",
     "href": "#",
     "active": false,
     "disabled": false
    }
   },
   {
    "type": "NavbarToggle",
    "props": {
     "id": "62d1a031-c704-4e00-a311-3708ff66b2e7",
     "parentId": "13408664-bc67-4b94-bd54-2b38925556eb"
    }
   },
   {
    "type": "NavbarCollapse",
    "props": {
     "id": "381e338a-823d-45cc-86e4-d29d9687b976",
     "parentId": "13408664-bc67-4b94-bd54-2b38925556eb"
    }
   },
   {
    "type": "Nav",
    "props": {
     "id": "e6000299-ee03-4aef-9945-f8989fd850c8",
     "parentId": "381e338a-823d-45cc-86e4-d29d9687b976",
     "navbar": true,
     "vertical": false
    }
   },
   {
    "type": "NavLink",
    "props": {
     "id": "e9eeeff3-2aa1-48fe-9477-f2f9fc60a15f",
     "parentId": "e6000299-ee03-4aef-9945-f8989fd850c8",
     "text": "Link",
     "href": "#",
     "active": false,
     "disabled": false
    }
   },
   {
    "type": "NavLink",
    "props": {
     "id": "ee9270fd-3074-421d-945f-ee5e45d7d8a6",
     "parentId": "e6000299-ee03-4aef-9945-f8989fd850c8",
     "text": "Link",
     "href": "#",
     "active": false,
     "disabled": false
    }
   }
  ]
 },
 {
  "type": "Table",
  "blocks": [
   {
    "type": "Table",
    "props": {
     "id": "331e0487-cd0a-4a38-aa19-b8d34bdba7c8",
     "striped": false,
     "bordered": false,
     "hover": false,
     "responsive": true
    }
   },
   {
    "type": "TableHead",
    "props": {
     "id": "5b8571a8-1d06-481d-9bd4-cb686f533d0a",
     "parentId": "331e0487-cd0a-4a38-aa19-b8d34bdba7c8"
    }
   },
   {
    "type": "TableRow",
    "props": {
     "id": "17292417-1134-4a2c-9c19-d0a4aea947df",
     "parentId": "5b8571a8-1d06-481d-9bd4-cb686f533d0a"
    }
   },
   {
    "type": "TableHeader",
    "props": {
     "id": "2022a7a3-63fd-40a4-adad-b2198e972eb7",
     "parentId": "17292417-1134-4a2c-9c19-d0a4aea947df",
     "colSpan": 1,
     "rowSpan": 1,
     "scope": "col"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "06fb2001-f469-4d28-a36b-ed63e30f579c",
     "parentId": "2022a7a3-63fd-40a4-adad-b2198e972eb7",
     "text": "Table body 1",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "TableHeader",
    "props": {
     "id": "43a6b55a-28be-41a1-b05d-4302cd1c2d84",
     "parentId": "17292417-1134-4a2c-9c19-d0a4aea947df",
     "colSpan": 1,
     "rowSpan": 1,
     "scope": "col"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "99c11bc0-1c46-41b6-b226-d39ca3de0135",
     "parentId": "43a6b55a-28be-41a1-b05d-4302cd1c2d84",
     "text": "Table body 2",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "TableBody",
    "props": {
     "id": "04b1310f-99f1-4d73-b0eb-d3be61b46a9d",
     "parentId": "331e0487-cd0a-4a38-aa19-b8d34bdba7c8"
    }
   },
   {
    "type": "TableRow",
    "props": {
     "id": "ef60cb6f-1c9d-4677-a7e2-8e54d378d3b5",
     "parentId": "04b1310f-99f1-4d73-b0eb-d3be61b46a9d"
    }
   },
   {
    "type": "TableCell",
    "props": {
     "id": "f2ccb3f3-0c1d-433e-b3e4-cf0bf40304b0",
     "parentId": "ef60cb6f-1c9d-4677-a7e2-8e54d378d3b5",
     "colSpan": 1,
     "rowSpan": 1
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "7eff92c2-25da-433b-a337-2e607229058b",
     "parentId": "f2ccb3f3-0c1d-433e-b3e4-cf0bf40304b0",
     "text": "Table body 3",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "TableCell",
    "props": {
     "id": "6b61cf08-5bd0-42dc-a0f9-607aad16e233",
     "parentId": "ef60cb6f-1c9d-4677-a7e2-8e54d378d3b5",
     "colSpan": 1,
     "rowSpan": 1
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "d1e920de-f637-48c1-bf69-37b4db830cb3",
     "parentId": "6b61cf08-5bd0-42dc-a0f9-607aad16e233",
     "text": "Table body 4",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Card",
  "blocks": [
   {
    "type": "Card",
    "props": {
     "id": "fbd02f99-6497-4eba-abd4-90c07e4e7686"
    }
   },
   {
    "type": "CardBody",
    "props": {
     "id": "c2405bb3-f3b2-4fb2-9caa-bf7a23cdf773",
     "parentId": "fbd02f99-6497-4eba-abd4-90c07e4e7686"
    }
   },
   {
    "type": "CardTitle",
    "props": {
     "id": "dc8e10cb-95b2-462d-94e9-070d24681663",
     "parentId": "c2405bb3-f3b2-4fb2-9caa-bf7a23cdf773",
     "text": "Card title",
     "element": "h5",
     "format": "plain"
    }
   },
   {
    "type": "CardText",
    "props": {
     "id": "0c72e43c-cf62-45c8-a895-d4d796e3dec1",
     "parentId": "c2405bb3-f3b2-4fb2-9caa-bf7a23cdf773",
     "text": "Card text",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Alert",
  "blocks": [
   {
    "type": "Alert",
    "props": {
     "id": "9c51c2cc-f280-43fb-b0a6-be61780d29de",
     "variant": "info"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "1008f3a7-8361-4602-8302-de57a1cb494d",
     "parentId": "9c51c2cc-f280-43fb-b0a6-be61780d29de",
     "text": "Alert body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Breadcrumb",
  "blocks": [
   {
    "type": "Breadcrumb",
    "props": {
     "id": "7e690bfc-bd08-45b7-8d69-10165b799540"
    }
   },
   {
    "type": "BreadcrumbItem",
    "props": {
     "id": "7711473b-504e-4adb-97b7-f70a5b5bbbc4",
     "parentId": "7e690bfc-bd08-45b7-8d69-10165b799540",
     "text": "Location",
     "active": false
    }
   }
  ]
 },
 {
  "type": "Pagination",
  "blocks": [
   {
    "type": "Pagination",
    "props": {
     "id": "4f80cb08-5309-444e-9dc0-66a1b22e1c97"
    }
   },
   {
    "type": "PaginationItem",
    "props": {
     "id": "7316f68d-d7c6-4859-b210-c5fc42d683d7",
     "parentId": "4f80cb08-5309-444e-9dc0-66a1b22e1c97",
     "text": "1",
     "active": false,
     "disabled": false
    }
   },
   {
    "type": "PaginationItem",
    "props": {
     "id": "8f46eb01-aec7-4825-b673-303b5ae9206a",
     "parentId": "4f80cb08-5309-444e-9dc0-66a1b22e1c97",
     "text": "1",
     "active": false,
     "disabled": false
    }
   }
  ]
 },
 {
  "type": "InputGroup",
  "blocks": [
   {
    "type": "InputGroup",
    "props": {
     "id": "17fe4c8f-aad0-40bf-85bf-a1ac0e1d8fa0"
    }
   },
   {
    "type": "InputGroupText",
    "props": {
     "id": "14cb85bc-f55c-4c6f-a9d0-58fa7f733d4d",
     "parentId": "17fe4c8f-aad0-40bf-85bf-a1ac0e1d8fa0",
     "text": "@",
     "format": "plain"
    }
   },
   {
    "type": "FormControl",
    "props": {
     "id": "3edd7d1d-ac40-4207-96aa-4ae8863859bd",
     "parentId": "17fe4c8f-aad0-40bf-85bf-a1ac0e1d8fa0",
     "type": "text",
     "label": "",
     "placeholder": "",
     "defaultValue": "",
     "required": false,
     "disabled": false,
     "controlOnly": true
    }
   }
  ]
 },
 {
  "type": "Toast",
  "blocks": [
   {
    "type": "Toast",
    "props": {
     "id": "e1e81f75-ab0c-4af8-b15e-7bf348637764",
     "title": "Notification",
     "defaultOpen": true,
     "autohide": false,
     "delay": 5000
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "51cb0996-4a07-42e8-be17-a0e70795481f",
     "parentId": "e1e81f75-ab0c-4af8-b15e-7bf348637764",
     "text": "Toast body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Modal",
  "blocks": [
   {
    "type": "Modal",
    "props": {
     "id": "34b88307-da6c-42ff-a2b1-a4f4ddac81e8",
     "title": "Dialog",
     "defaultOpen": false,
     "size": "lg",
     "centered": true,
     "scrollable": true,
     "closeButton": true,
     "inline": true
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "c6130146-1885-41fe-8fdf-7bf8f7dd4f53",
     "parentId": "34b88307-da6c-42ff-a2b1-a4f4ddac81e8",
     "text": "Modal body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Offcanvas",
  "blocks": [
   {
    "type": "Offcanvas",
    "props": {
     "id": "168b702b-f9d9-4c3e-b8f2-8529879e311e",
     "title": "Details",
     "defaultOpen": false,
     "placement": "end",
     "backdrop": true,
     "closeButton": true
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "fd341778-a4ac-4d99-a249-9b84d4128091",
     "parentId": "168b702b-f9d9-4c3e-b8f2-8529879e311e",
     "text": "Offcanvas body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Figure",
  "blocks": [
   {
    "type": "Figure",
    "props": {
     "id": "6611a8d4-9f86-4a0a-a6db-359047631228"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "7f5a368e-8c44-4d9b-ab98-04115cc3d868",
     "parentId": "6611a8d4-9f86-4a0a-a6db-359047631228",
     "text": "Figure body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "ContentList",
  "blocks": [
   {
    "type": "ContentList",
    "props": {
     "id": "ffbdd26c-9f50-47c9-952b-6b9227a28011",
     "ordered": false,
     "unstyled": false,
     "inline": false
    }
   },
   {
    "type": "ContentListItem",
    "props": {
     "id": "bae1d6d7-aeb9-4a9c-bcc1-eb90fe1bbbcc",
     "parentId": "ffbdd26c-9f50-47c9-952b-6b9227a28011"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "696616ce-7389-486b-aee7-0ab68f2dc970",
     "parentId": "bae1d6d7-aeb9-4a9c-bcc1-eb90fe1bbbcc",
     "text": "ContentList body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "DescriptionList",
  "blocks": [
   {
    "type": "DescriptionList",
    "props": {
     "id": "acc4d07b-4248-4092-8d73-0a23b85007c1"
    }
   },
   {
    "type": "DescriptionTerm",
    "props": {
     "id": "e696f82e-c72e-4872-a421-5de4dd9f1aa7",
     "parentId": "acc4d07b-4248-4092-8d73-0a23b85007c1"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "268aa080-d62c-444e-902c-76479733442c",
     "parentId": "e696f82e-c72e-4872-a421-5de4dd9f1aa7",
     "text": "DescriptionList body 1",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "DescriptionDetails",
    "props": {
     "id": "8943be8a-73b3-4c97-ac92-e78b5a6623cd",
     "parentId": "acc4d07b-4248-4092-8d73-0a23b85007c1"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "8f63c26b-04df-46ad-bbf3-9701e69aac28",
     "parentId": "8943be8a-73b3-4c97-ac92-e78b5a6623cd",
     "text": "DescriptionList body 2",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "ProgressGroup",
  "blocks": [
   {
    "type": "ProgressGroup",
    "props": {
     "id": "bd2c9e1f-3d73-4279-b244-8be9fe311a59"
    }
   },
   {
    "type": "Progress",
    "props": {
     "id": "3bf8a6b8-8130-4509-9f04-761617905e3a",
     "parentId": "bd2c9e1f-3d73-4279-b244-8be9fe311a59",
     "value": 0,
     "min": 0,
     "max": 100,
     "label": "",
     "variant": "primary",
     "striped": false,
     "animated": false
    }
   },
   {
    "type": "Progress",
    "props": {
     "id": "a711dec6-c09d-4072-93e4-2f89d1793fde",
     "parentId": "bd2c9e1f-3d73-4279-b244-8be9fe311a59",
     "value": 0,
     "min": 0,
     "max": 100,
     "label": "",
     "variant": "primary",
     "striped": false,
     "animated": false
    }
   }
  ]
 },
 {
  "type": "Carousel",
  "blocks": [
   {
    "type": "Carousel",
    "props": {
     "id": "a46c8326-c90a-4caa-a66b-758176f6e89a",
     "controls": true,
     "indicators": true,
     "fade": false,
     "interval": 0,
     "defaultActiveKey": ""
    }
   },
   {
    "type": "CarouselItem",
    "props": {
     "id": "86098f72-c511-4e72-bbec-7a4268950430",
     "parentId": "a46c8326-c90a-4caa-a66b-758176f6e89a",
     "eventKey": "86098f72-c511-4e72-bbec-7a4268950430",
     "title": "",
     "caption": ""
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "34eeb5a1-7667-44cd-8fd8-6f9c5ab9217e",
     "parentId": "86098f72-c511-4e72-bbec-7a4268950430",
     "text": "Carousel body 1",
     "element": "p",
     "format": "plain"
    }
   },
   {
    "type": "CarouselItem",
    "props": {
     "id": "24886eb9-7bd8-4bf7-9dc0-616afabb7eb2",
     "parentId": "a46c8326-c90a-4caa-a66b-758176f6e89a",
     "eventKey": "24886eb9-7bd8-4bf7-9dc0-616afabb7eb2",
     "title": "",
     "caption": ""
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "6bd9b3d2-1520-4951-bb8b-840ab6750535",
     "parentId": "24886eb9-7bd8-4bf7-9dc0-616afabb7eb2",
     "text": "Carousel body 2",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Popover",
  "blocks": [
   {
    "type": "Popover",
    "props": {
     "id": "eff7cd89-5719-463c-a600-0ae18db4d519",
     "title": "More information",
     "text": "Details",
     "placement": "end"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "517bb26d-0d99-4e7d-a0a3-4be24a2e0c91",
     "parentId": "eff7cd89-5719-463c-a600-0ae18db4d519",
     "text": "Popover body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Tooltip",
  "blocks": [
   {
    "type": "Tooltip",
    "props": {
     "id": "b25f8eba-74f4-4e72-be3c-d2c8040740cf",
     "text": "More information",
     "placement": "top"
    }
   },
   {
    "type": "Text",
    "props": {
     "id": "87b2f8e4-697b-4a47-a816-c6b3b18338b5",
     "parentId": "b25f8eba-74f4-4e72-be3c-d2c8040740cf",
     "text": "Tooltip body 1",
     "element": "p",
     "format": "plain"
    }
   }
  ]
 },
 {
  "type": "Dropdown-nav",
  "blocks": [
   {
    "type": "Dropdown",
    "props": {
     "id": "737d6523-1c07-4dfe-b8ab-9036a3452c11",
     "text": "nav options",
     "variant": "secondary",
     "nav": true
    }
   },
   {
    "type": "DropdownItem",
    "props": {
     "id": "6d8ec077-64ab-4677-acf2-48693f817b70",
     "parentId": "737d6523-1c07-4dfe-b8ab-9036a3452c11",
     "text": "Option",
     "variant": "primary",
     "outline": false,
     "disabled": false,
     "action": "none",
     "newWindow": false
    }
   }
  ]
 },
 {
  "type": "Dropdown-split",
  "blocks": [
   {
    "type": "Dropdown",
    "props": {
     "id": "1cae429f-5865-4fbe-a1d1-89e563871b75",
     "text": "split options",
     "variant": "secondary",
     "split": true
    }
   },
   {
    "type": "DropdownItem",
    "props": {
     "id": "c594c748-6cd1-414d-8c37-3417bccf8770",
     "parentId": "1cae429f-5865-4fbe-a1d1-89e563871b75",
     "text": "Option",
     "variant": "primary",
     "outline": false,
     "disabled": false,
     "action": "none",
     "newWindow": false
    }
   }
  ]
 }
,
 {type:'Popover-trigger',blocks:[{type:'Popover',props:{id:'00000000-0000-4000-8000-000000055555',triggerText:'Audit popover',title:'Audit title',text:'Audit details',placement:'bottom'}}]},
 {type:'Tooltip-trigger',blocks:[{type:'Tooltip',props:{id:'00000000-0000-4000-8000-000000055556',triggerText:'Audit tooltip',text:'Audit hint',placement:'bottom'}}]}
,
 {type:'Gallery-heading',blocks:[
  {type:'Group',props:{id:'00000000-0000-4000-8000-000000055557',element:'section',cssClasses:'bs-docs-section'}},
  {type:'Group',props:{id:'00000000-0000-4000-8000-000000055558',parentId:'00000000-0000-4000-8000-000000055557',element:'div',cssClasses:'page-header'}},
  {type:'Text',props:{id:'00000000-0000-4000-8000-000000055559',parentId:'00000000-0000-4000-8000-000000055558',element:'h1',format:'plain',text:'Reference heading'}}
 ]}
] as const;
