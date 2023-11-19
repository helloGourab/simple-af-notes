//---------------------------------------------------------------Selecting Elements--------------------------------------------------------------

const container = document.querySelector('.container');
const inputFormContainer = document.querySelector('#input_form_container');
const myForm = document.querySelector('#my_form');
const addNote = document.querySelector('#add_note');
const addNote2 = document.querySelector('#add_note_2');
const allNotes = document.querySelector('#all_notes');
const inputFormContainerHeading = document.querySelector('#input_form_container_heading');
const emptyScreenText = document.querySelector('#empty');
const clearAll = document.querySelector('#clear_all');
const viewNoteWindow = document.querySelector('#view_note');
const closeViewNote = document.querySelector('#close_view_note');

// -------------------------------------------------------Global Variable Initialization---------------------------------------------------------

let isEditing = false;
let noteToEdit = null;
let untitledNoteNumber = 0;

// -----------------------------------------------------------------Function Definitions---------------------------------------------------------

const saveNoteToLocalStorage = (noteTitle, noteContent) => { //saves the data of new note to local storage while creating one
    const existingNotes = JSON.parse(localStorage.getItem('notes')) || [];
    existingNotes.push({ title: noteTitle, content: noteContent });
    localStorage.setItem('notes', JSON.stringify(existingNotes));
}

const deleteNoteFromLocalStorage = (noteTitle) => { //removes the data of deleted note from local storage when deleted from UI
    const existingNotes = JSON.parse(localStorage.getItem('notes')) || [];
    const noteIndex = existingNotes.findIndex((note) => note.title === noteTitle);

    if (noteIndex !== -1){
      existingNotes.splice(noteIndex, 1);
      localStorage.setItem('notes', JSON.stringify(existingNotes));
    }
}  

const addNodeButton = () => { //displaying the input form when the add Note button is clicked
    inputFormContainer.style.display = 'block';
    emptyScreenText.style.display = 'none'
    inputFormContainerHeading.innerText = `New Note`;
}

const userInputs = (event) => { //extracts user inputs from the input form, setting a default title if none is provided
    event.preventDefault();
    
    let noteTitle = document.querySelector('#note_title').value;
    if(document.querySelector('#note_title').value === ''){
        alert("You must enter a note title !")
        return null
    }
    const noteContent = document.querySelector('#note_content').value;
    return [noteTitle, noteContent];
}

const createNewNote = ([noteTitle, noteContent]) => { //creates a new note element and appends it to the list of all notes
    const existingNotes = JSON.parse(localStorage.getItem('notes')) || [];
    const isDuplicateTitle = existingNotes.some(note => note.title === noteTitle);

    if(isDuplicateTitle){ //validating input to prevent duplicate note title
        alert("Note with the same title already exists. Please choose a different title.");
        return;
    }

    let newNote = document.createElement('li');
    let newNoteContent = 
    `<div class="viewable">

        <div class="heading">

            <h1>${noteTitle}</h1>

            <div class="btn">
                <button><i class="fa-solid fa-pen edit"></i></button>
                <button><i class="fa-solid fa-trash remove"></i></button>
            </div>

        </div>
        
        <p>
            ${noteContent}
        </p>

    </div>`

    newNote.innerHTML = newNoteContent;
    allNotes.append(newNote);

    document.querySelector('#note_title').value = '';
    document.querySelector('#note_content').value = '';

    inputFormContainer.style.display = 'none';

    saveNoteToLocalStorage(noteTitle, noteContent);
}

const appendNoteToUI = (noteTitle, noteContent) => { //updates the UI with pre-existing notes on refresh
    let newNote = document.createElement('li');
    let newNoteContent = 
    `<div class="viewable">

        <div class="heading">

            <h1>${noteTitle}</h1>

            <div class="btn">
                <button><i class="fa-solid fa-pen edit"></i></button>
                <button><i class="fa-solid fa-trash remove"></i></button>
            </div>

        </div>
        
        <p>
            ${noteContent}
        </p>

    </div>`

    newNote.innerHTML = newNoteContent;
    allNotes.append(newNote);
}

const deleteNote = (target) => { //deletes a note element
    const remove = target.parentNode.parentNode.parentNode.parentNode.parentNode;
    remove.remove();
    if(allNotes.innerText === ''){
        emptyScreenText.style.display = 'block'
        clearAll.style.display = 'none';
    }

    let headingElement = target.closest('.viewable').querySelector('.heading h1');
    deleteNoteFromLocalStorage(headingElement.innerText);
}

const editNote = (target) => { //prepares the input form for editing an existing note
    addNote.style.display = 'none';
    addNote2.style.display = 'none';
    clearAll.style.display = 'none';

    let note = target.parentNode.parentNode.parentNode.parentNode.parentNode
    let headingElement = target.parentNode.parentNode.previousElementSibling;
    let paragraphElement = target.parentNode.parentNode.parentNode.nextElementSibling;

    inputFormContainer.style.display = 'block';
    inputFormContainerHeading.innerText = `Edit Note`;

    document.querySelector('#note_title').value = headingElement.innerText;
    document.querySelector('#note_content').value = paragraphElement.innerText;

    noteToEdit = note;
    console.log(noteToEdit)
    isEditing = true;
}

const viewNote = (target) =>{ //allows to view specified node
    addNote2.style.display = 'none';
    inputFormContainer.style.display = 'none';
    container.style.opacity = '0%'

    viewNoteWindow.style.display = 'flex';

    let headingElement;
    let paragraphElement;

    if(target.tagName === 'LI'){
        headingElement = target.querySelector('.viewable .heading h1').innerText;
        paragraphElement = target.querySelector('.viewable p').innerText;
    }
    if(target.tagName === 'H1'){
        headingElement = target.innerText;
        paragraphElement = target.closest('.viewable').querySelector('p').innerText;
    }
    if(target.tagName === 'P'){
        headingElement = target.closest('.viewable').querySelector('.heading h1').innerText;
        paragraphElement = target.innerText;
    }
    if(target.classList.contains('btn')){
        headingElement = target.closest('.viewable').querySelector('.heading h1').innerText;
        paragraphElement = target.closest('.viewable').querySelector('p').innerText;
    }

    document.querySelector('#view_note_title').innerText = headingElement;
    document.querySelector('#view_note_content').innerText = paragraphElement;
}

const loadNotesFromLocalStorage = () => { //updates UI with the existing notes from previous session upon refresh
    const existingNotes = JSON.parse(localStorage.getItem('notes')) || [];
  
    existingNotes.forEach(({ title, content }) => {
        appendNoteToUI(title, content);
    });
}

const updateNoteInLocalStorage = (noteTitle, newTitle, newContent) => { // editing the values of internal storage to sync with UI
    const existingNotes = JSON.parse(localStorage.getItem('notes')) || [];
  
    const noteIndex = existingNotes.findIndex((note) => note.title === noteTitle);
  
    if (noteIndex !== -1) {
        existingNotes[noteIndex] = { title: newTitle, content: newContent };
        localStorage.setItem('notes', JSON.stringify(existingNotes));
    }
}

const clearAllNotes = () => { //handling case for clear all button
    allNotes.innerHTML = '';
    inputFormContainer.style.display = 'none';
    addNote.style.display = 'block';

    localStorage.removeItem('notes');
  
    if(allNotes.innerText === ''){
      emptyScreenText.style.display = 'block';
      clearAll.style.display = 'none';
    }

    document.querySelector('#note_title').value = '';
    document.querySelector('#note_content').value = '';
    untitledNoteNumber = 0;
}

// --------------------------------------------------adding event listeners---------------------------------------------------------------------

addNote.addEventListener('click', () => { //Add-Note Button Use Case
    addNodeButton();
});

addNote2.addEventListener('click', () => { //Add-Note Button Use Case for small screens
    addNodeButton();
});

myForm.addEventListener('submit', (e) =>{ //Fetching Inputs & Creating New Notes using done and cancel buttons
    const clickedButtonValue = e.submitter.value;
    const userInputsReturnVal = userInputs(e);

    if (userInputsReturnVal != null){
        if (clickedButtonValue === 'done'){
            clearAll.style.display = 'block';

            if(isEditing){
                const existingNotes = JSON.parse(localStorage.getItem('notes')) || [];
                const isDuplicateTitle = existingNotes.some(note => note.title === userInputsReturnVal[0]);
                headingOfNoteToEdit = noteToEdit.querySelector('.viewable .heading h1').innerText;

                if(isDuplicateTitle && userInputsReturnVal[0] != headingOfNoteToEdit){ //validating input to prevent duplicate note title
                    alert("Note with the same title already exists. Please choose a different title.");
                    return;
                }
                let headingElement = noteToEdit.querySelector('h1');
                let paragraphElementElement = noteToEdit.querySelector('p');

                updateNoteInLocalStorage(headingElement.innerText, userInputsReturnVal[0], userInputsReturnVal[1]);

                headingElement.innerText = userInputsReturnVal[0];
                paragraphElementElement.innerText = userInputsReturnVal[1];

                isEditing = false;
                noteToEdit = null;
            }
            else{
                createNewNote(userInputsReturnVal);
            }
        }
        
        else if (clickedButtonValue === 'cancel'){
            if(allNotes.innerText === ''){
                emptyScreenText.style.display = 'block'
                clearAll.style.display = 'none';
            }
            if(isEditing){
                clearAll.style.display = 'block';
            }
            isEditing = false;
        }
    }

    inputFormContainer.style.display = 'none';
    addNote.style.display = 'block';
    if (window.innerWidth < 769) {
        addNote2.style.display = 'block';
    }
    if(allNotes.innerText == ''){
        emptyScreenText.style.display = 'block';
    }
    document.querySelector('#note_title').value = '';
    document.querySelector('#note_content').value = '';
});

allNotes.addEventListener('click', (e) =>{ //Use Case Of Edit & Delete Button
    if(e.target.classList.contains('remove')){
        deleteNote(e.target);
    }

    if(e.target.classList.contains('edit')){
        editNote(e.target);
    }

    if(e.target.tagName === 'LI' || e.target.tagName === 'P' || e.target.tagName === 'H1' || e.target.classList.contains('btn')){
        viewNote(e.target);
    }
})

clearAll.addEventListener('click', () => { //Use Case Of Clear_All Button
    clearAllNotes();
});

closeViewNote.addEventListener('click', () => { //Use Case Of close_view_note_btn
    addNote2.style.display = 'block';
    container.style.opacity = '100%';
    viewNoteWindow.style.display = 'none';
});

// ------------------------------------------------------------on page refresh-----------------------------------------------------------

loadNotesFromLocalStorage(); //updates the UI on refresh

if(allNotes.innerText != ''){ //sets up the UI for pre-existing nodes from previous sessions
    emptyScreenText.style.display = 'none';
    clearAll.style.display = 'block';
}
