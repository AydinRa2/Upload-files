const fileList = document.querySelector(".file-list");
const fileBrowseButton = document.querySelector(".file-browse-button");
const fileBrowseInput = document.querySelector(".file-browser-input");
const fileUploadBox = document.querySelector(".file-upload-box");
const instructionText = fileUploadBox.querySelector(".file-instruction");
const fileCompletedStatus = document.querySelector(".file-completed-status");

let totalFiles = 0;
let completedFiles = 0;

const formatFileSize = (bytes) => {
    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    return `${(bytes / 1024).toFixed(2)} KB`;
};

const updateCompletedStatus = () => {
    fileCompletedStatus.innerText = `${completedFiles} / ${totalFiles} files completed`;
};

const createFileItemHTML = (file, uniqueIdentifier) => {
    const { name, size } = file;
    const extension = name.split(".").pop();

    return `
        <li class="file-item" id="file-item-${uniqueIdentifier}">
            <div class="file-extension">${extension}</div>

            <div class="file-content-wrapper">
                <div class="file-content">
                    <div class="file-details">
                        <h5 class="file-name">${name}</h5>

                        <div class="file-info">
                            <small class="file-size">
                                0 KB / ${formatFileSize(size)}
                            </small>
                            <small class="file-divider">•</small>
                            <small class="file-status">Uploading...</small>
                        </div>
                    </div>

                    <button class="cancel-button" type="button">
                        <i class="bx bx-x"></i>
                    </button>
                </div>

                <div class="file-progress-bar">
                    <div class="file-progress"></div>
                </div>
            </div>
        </li>
    `;
};

const handleFileUploading = (file, uniqueIdentifier) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    formData.append("file", file);

    xhr.upload.addEventListener("progress", (event) => {
        if (!event.lengthComputable) return;

        const fileItem = document.querySelector(`#file-item-${uniqueIdentifier}`);
        const fileProgress = fileItem.querySelector(".file-progress");
        const fileSize = fileItem.querySelector(".file-size");

        const progress = Math.round((event.loaded / event.total) * 100);

        fileProgress.style.width = `${progress}%`;
        fileSize.innerText = `${formatFileSize(event.loaded)} / ${formatFileSize(event.total)}`;
    });

    xhr.open("POST", "api.php", true);
    xhr.send(formData);

    return xhr;
};

const handleSelectedFiles = (files) => {
    const selectedFiles = [...files];

    if (selectedFiles.length === 0) return;

    totalFiles += selectedFiles.length;
    updateCompletedStatus();

    selectedFiles.forEach((file, index) => {
        const uniqueIdentifier = Date.now() + index;
        const fileItemHTML = createFileItemHTML(file, uniqueIdentifier);

        fileList.insertAdjacentHTML("afterbegin", fileItemHTML);

        const currentFileItem = document.querySelector(`#file-item-${uniqueIdentifier}`);
        const cancelButton = currentFileItem.querySelector(".cancel-button");
        const fileStatus = currentFileItem.querySelector(".file-status");

        const xhr = handleFileUploading(file, uniqueIdentifier);

        xhr.addEventListener("readystatechange", () => {
            if (xhr.readyState !== XMLHttpRequest.DONE) return;

            if (xhr.status === 200) {
                completedFiles++;

                cancelButton.remove();
                fileStatus.innerText = "Completed";
                fileStatus.style.color = "#00B125";

                updateCompletedStatus();
            }
        });

        cancelButton.addEventListener("click", () => {
            xhr.abort();

            fileStatus.innerText = "Canceled";
            fileStatus.style.color = "#E3413F";
            cancelButton.remove();
        });

        xhr.addEventListener("error", () => {
            fileStatus.innerText = "Failed";
            fileStatus.style.color = "#E3413F";
            cancelButton.remove();

            alert("An error occurred during the file upload!");
        });
    });
};

fileUploadBox.addEventListener("dragover", (event) => {
    event.preventDefault();

    fileUploadBox.classList.add("active");
    instructionText.innerText = "Release to upload or";
});

fileUploadBox.addEventListener("dragleave", (event) => {
    event.preventDefault();

    fileUploadBox.classList.remove("active");
    instructionText.innerText = "Drag files here or";
});

fileUploadBox.addEventListener("drop", (event) => {
    event.preventDefault();

    fileUploadBox.classList.remove("active");
    instructionText.innerText = "Drag files here or";

    handleSelectedFiles(event.dataTransfer.files);
});

fileBrowseInput.addEventListener("change", (event) => {
    handleSelectedFiles(event.target.files);

    event.target.value = "";
});

fileBrowseButton.addEventListener("click", () => {
    fileBrowseInput.click();
});
