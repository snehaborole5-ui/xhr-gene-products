const cl = console.log;

const loader = document.getElementById('loader'); 
const productCardsContainer = document.getElementById('productCardsContainer');
const productForm = document.getElementById('productForm');
const titleControl = document.getElementById('title');
const priceControl = document.getElementById('price');
const brandControl = document.getElementById('brand');
const userIdControl = document.getElementById('userId');
const thumbnailControl = document.getElementById('thumbnail');
const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

const BASE_URL = `https://promise-crud-sneha-b21-default-rtdb.asia-southeast1.firebasedatabase.app`;
const PRODUCT_URL = `${BASE_URL}/realproducts.json`;

let productsArr = [];
let updateId = null;

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon || 'success',
        showConfirmButton: true,      
        confirmButtonText: 'OK',       
        confirmButtonColor: '#ff416c'  
    });
}

function initTooltips() {
    if (window.$ && typeof $.fn.tooltip === 'function') {
        $('[data-toggle="tooltip"]').tooltip('dispose'); 
        $('[data-toggle="tooltip"]').tooltip({ boundary: 'window' }); 
    }
}

function makeapicall(methodName, api_url, body = null, successcb, errorcb) {
    if (loader) loader.style.display = 'flex'; 
    
    let xhr = new XMLHttpRequest();
    xhr.open(methodName, api_url);
    xhr.setRequestHeader("Content-Type", "application/json"); // Firebase साठी हे आवश्यक आहे
    
    xhr.send(body ? JSON.stringify(body) : null);
    
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response);
            if (methodName == 'GET') {
                successcb(res);
            } else if (methodName == 'POST') {
                body.id = res.name;
                successcb(body);
            } else if (methodName == 'PUT' || methodName == 'PATCH') {
                successcb(res);
            } else {
                successcb();
            }
        } else {
            let err = JSON.parse(xhr.response);
            errorcb(err, 'error');
        }
        if (loader) loader.style.display = 'none'; 
    };

    xhr.onerror = function() {
        if (loader) loader.style.display = 'none'; 
        errorcb('Network Error!', 'error');
    };
}


function fetchProductsList() {
    makeapicall('GET', PRODUCT_URL, null, generateCards, snackbar);
}

fetchProductsList();

function generateCards(dataObj, highlightId = null) {
    productsArr = []; 
    
    if (dataObj) {
        let keys = Object.keys(dataObj);
        keys.forEach(key => {
            
            productsArr.unshift({
                id: key,
                ...dataObj[key]
            });
        });
    }

    let result = ``;

    if (productsArr.length === 0) {
        if (productCardsContainer) productCardsContainer.innerHTML = `<div class="col-12 text-center font-weight-bold my-4 text-secondary">No Products Found!</div>`;
        return;
    }

    let totalLength = productsArr.length;

    productsArr.forEach((product, index) => {
        let customId = totalLength - index; 
        
        
        let liveImg = product.thumbnail && product.thumbnail.trim() !== "" ? product.thumbnail : `https://picsum.photos/id/${(index % 30) + 10}/500/400`;
        
        result += `<div class="col-md-4 mb-4" id="card-${product.id}">
                    <div class="card album-card h-100">
                        <div class="card-body d-flex flex-column p-3">
                            <div class="image-container mb-3">
                                <img src="${liveImg}" alt="${product.title}" class="product-img">
                            </div>
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <span class="badge badge-pill text-dark font-weight-bold px-3 py-2" style="background: #ffffff; border-radius: 8px;"># ${customId}</span>
                                <span class="badge text-white px-3 py-2" style="background: rgba(255, 255, 255, 0.2); border-radius: 8px;">User: ${product.userId}</span>
                            </div>
                            <div class="text-white small uppercase font-weight-bold tracking-wider mb-1" style="font-size:0.75rem; opacity:0.8;">
                                Brand: ${product.brand || 'Generic'}
                            </div>
                            <h5 class="card-title text-white font-weight-bold card-title-text mb-2" data-toggle="tooltip" title="${product.title}">
                                ${product.title}
                            </h5>
                            <div class="text-white font-weight-bold mb-3" style="font-size: 1.3rem;">
                                $${product.price}
                            </div>
                            <div class="mt-auto d-flex justify-content-between align-items-center pt-3" style="border-top: 1px solid rgba(255, 255, 255, 0.2);">
                                <button onclick="onEdit('${product.id}')" class="btn btn-sm btn-light text-primary font-weight-bold" style="border-radius: 8px; padding: 6px 20px;" data-toggle="tooltip" title="Edit This Product">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button onclick="onRemove('${product.id}')" class="btn btn-sm btn-danger font-weight-bold" style="border-radius: 8px; padding: 6px 20px; background-color: #ff3344; border: none;" data-toggle="tooltip" title="Delete This Product">
                                    <i class="fas fa-trash-alt"></i> Remove
                                </button>
                            </div>
                        </div>
                    </div>
                </div>`;
    });

    if (productCardsContainer) {
        productCardsContainer.innerHTML = result;
    }
    
    initTooltips(); 

    if (highlightId) {
        setTimeout(() => {
            let cardElement = document.getElementById(`card-${highlightId}`);
            if (cardElement) {
                cardElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                let targetInner = cardElement.querySelector('.album-card');
                if (targetInner) {
                    targetInner.classList.add('highlight');
                    setTimeout(() => { targetInner.classList.remove('highlight'); }, 4000);
                }
            }
        }, 300);
    }
}


function onProductSubmit(eve) {
    eve.preventDefault();
    let newProduct = {
        title: titleControl.value.trim(),
        price: Number(priceControl.value),
        brand: brandControl.value.trim(),
        userId: userIdControl.value,
        thumbnail: thumbnailControl.value.trim()
    };

    makeapicall('POST', PRODUCT_URL, newProduct, AddCardonUI, snackbar);
}

function AddCardonUI(res) {
    productForm.reset();
    snackbar(`The Product With Id ${res.id} Is Added Successfully !!`, 'success');
    
    makeapicall('GET', PRODUCT_URL, null, (data) => {
        generateCards(data, res.id);
    }, snackbar);
}


function onEdit(id) {
    updateId = id;
    let editURL = `${BASE_URL}/realproducts/${updateId}.json`;
    makeapicall('GET', editURL, null, populateForm, snackbar);
}

function populateForm(resObj) {
    titleControl.value = resObj.title || '';
    priceControl.value = resObj.price || '';
    brandControl.value = resObj.brand || '';
    userIdControl.value = resObj.userId || '';
    thumbnailControl.value = resObj.thumbnail || '';

    addBtn.classList.add('d-none');
    updateBtn.classList.remove('d-none');

    productForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
}


function onUpdateProduct(eve) {
    if (eve) eve.preventDefault();

    let updateObj = {
        title: titleControl.value.trim(),
        price: Number(priceControl.value),
        brand: brandControl.value.trim(),
        userId: userIdControl.value,
        thumbnail: thumbnailControl.value.trim(),
        id: updateId
    };

    let updateURL = `${BASE_URL}/realproducts/${updateId}.json`;
    makeapicall('PUT', updateURL, updateObj, updateOnUI, snackbar);
}

function updateOnUI(res) {
    let targetId = updateId;
    updateId = null;

    productForm.reset();
    addBtn.classList.remove('d-none');
    updateBtn.classList.add('d-none');

    snackbar(`The Product with Id ${res.id} is Updated Successfully!!`, 'success');
    makeapicall('GET', PRODUCT_URL, null, (data) => generateCards(data, targetId), snackbar);
}


function onRemove(id) {
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: '#ff416c',
        cancelButtonColor: '#d33',
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            let removeURL = `${BASE_URL}/realproducts/${id}.json`;
            makeapicall('DELETE', removeURL, null, () => {
                snackbar(`The Product Item is Removed !!`, 'success');
                fetchProductsList();
            }, snackbar);
        }
    });
}

productForm.addEventListener('submit', onProductSubmit);
updateBtn.addEventListener('click', onUpdateProduct);