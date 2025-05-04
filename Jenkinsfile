pipeline {
    agent any
    tools { nodejs "NodeJS" }
    triggers {
       githubPush()
    }
    environment {
                PROJECT = 'my-project'
                APP_NAME = 'chat-app'
                ACR="chatappcontainer.azurecr.io"
                SERVICE_NAME = "${APP_NAME}-frontend"
                SERVICE_NAME_BACKEND = "${APP_NAME}-backend"  
                SERVICE_NAME_SOCKET = "${APP_NAME}-socket"  
                IMAGE_VERSION = 'development'
                NAMESPACE= 'jenkins-agent'
                IMAGE_TAG="${IMAGE_VERSION}.${BUILD_NUMBER}"
                IMAGE_DOCKER = "${PROJECT}/${SERVICE_NAME}:${IMAGE_TAG}"
                IMAGE_DOCKER_REGISTRY="${ACR}/${IMAGE_DOCKER}"
                IMAGE_DOCKER_BACKEND = "${PROJECT}/${SERVICE_NAME_BACKEND}:${IMAGE_TAG}"
                IMAGE_DOCKER_REGISTRY_BK="${ACR}/${IMAGE_DOCKER_BACKEND}"
                IMAGE_DOCKER_SOCKET = "${PROJECT}/${SERVICE_NAME_SOCKET}:${IMAGE_TAG}"
                IMAGE_DOCKER_REGISTRY_SOCKET="${ACR}/${IMAGE_DOCKER_SOCKET}"
    }
    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/NGHIAVN1/chat-app.git', credentialsId: 'github-account'
                checkout scm
            }
            
        }

 
        stage('Build Frontend'){
            steps {
                sh 'npm --version' 
                sh 'az acr login -n chatappcontainer'
                sh 'cd ${WORKSPACE}/frontend && docker build -t ${IMAGE_DOCKER} .'
                sh 'docker tag ${IMAGE_DOCKER} ${IMAGE_DOCKER_REGISTRY}'
                sh 'docker push ${IMAGE_DOCKER_REGISTRY}'
                sh 'docker image rm ${IMAGE_DOCKER}'
                sh 'docker image rm ${IMAGE_DOCKER_REGISTRY}'

            }
        }
        stage('Build Backend'){
            steps {
                sh 'cd ${WORKSPACE}/backend && docker build -t ${IMAGE_DOCKER_BACKEND} .'
                sh 'docker tag ${IMAGE_DOCKER_BACKEND} ${IMAGE_DOCKER_REGISTRY_BK}'
                sh 'docker push ${IMAGE_DOCKER_REGISTRY_BK}'
                sh 'docker image rm ${IMAGE_DOCKER_BACKEND}'
                sh 'docker image rm ${IMAGE_DOCKER_REGISTRY_BK}'

            }
        }
               stage('Frontend Test') {
            steps {
                sh 'echo "Running Frontend Tests"'
                sh 'cd ${WORKSPACE}/frontend && npm install'
                sh 'cd ${WORKSPACE}/frontend && npm run test:ci'
            }
            post {
                always {
                    // publishHTML([
                    //     allowMissing: false,
                    //     alwaysLinkToLastBuild: true,
                    //     keepAll: true,
                    //     reportDir: 'frontend/test-reports',
                    //     reportFiles: 'test-report.html',
                    //     reportName: 'Frontend Test Report',
                    //     reportTitles: 'Chat App Test Results'
                    // ])
                    
                    // Publish code coverage
                    publishHTML([
                        allowMissing: false,
                        alwaysLinkToLastBuild: true,
                        keepAll: true,
                        reportDir: 'frontend/coverage/lcov-report',
                        reportFiles: 'index.html',
                        reportName: 'Code Coverage Report',
                        reportTitles: 'Code Coverage'
                    ])
                }
            }
        }

        stage('Build Socket Server'){
            steps {
                sh 'cd ${WORKSPACE}/socket && docker build -t ${IMAGE_DOCKER_SOCKET} .'
                sh 'docker tag ${IMAGE_DOCKER_SOCKET} ${IMAGE_DOCKER_REGISTRY_SOCKET}'
                sh 'docker push ${IMAGE_DOCKER_REGISTRY_SOCKET}'
                sh 'docker image rm ${IMAGE_DOCKER_SOCKET}'
                sh 'docker image rm ${IMAGE_DOCKER_REGISTRY_SOCKET}'
            }
        }

        stage('Deployment Backend') {
            steps {
              withKubeConfig([credentialsId: 'devKubeConfigFileSecret',
                    serverUrl: 'https://192.168.1.40:6443',
                    ]) { 
                        sh 'chmod -R +rwx ${WORKSPACE}/backend/jenkins-kubernetes-deployment'
                        sh '''
                            cd ${WORKSPACE}/backend/jenkins-kubernetes-deployment/
                            sed -i "s|IMAGE_PLACEHOLDER|${IMAGE_DOCKER_REGISTRY_BK}|g" deployment.yaml
                            kubectl apply -f deployment.yaml
                            kubectl apply -f service.yaml
                         '''               
                         
       }
            }
        }
        
        stage('Deployment Frontend') {
            steps {
              withKubeConfig([credentialsId: 'devKubeConfigFileSecret',
                    serverUrl: 'https://192.168.1.40:6443',
                    ]) { 
                        sh 'chmod -R +rwx ./frontend/jenkins-kubernetes-deployment'
                        sh '''
                            cd ./frontend/jenkins-kubernetes-deployment/
                            sed -i "s|IMAGE_PLACEHOLDER|${IMAGE_DOCKER_REGISTRY}|g" deployment.yaml
                            kubectl apply -f deployment.yaml
                            kubectl apply -f service1.yaml
                            
                        '''
       }
            }
        }
 stage('Deployment Socket Sever') {
            steps {

              withKubeConfig([credentialsId: 'devKubeConfigFileSecret',
                    serverUrl: 'https://192.168.1.40:6443',
                    ]) { 
                        sh 'chmod -R +rwx ./socket/kubernetes-deployment'
                        sh '''
                            cd ./socket/kubernetes-deployment/
                            sed -i "s|IMAGE_PLACEHOLDER|${IMAGE_DOCKER_REGISTRY_SOCKET}|g" deployment.yaml
                            kubectl apply -f deployment.yaml
                            kubectl apply -f service.yaml
                        '''
       }
            }
        }
         stage('Check health nodes') {
            steps {

              withKubeConfig([credentialsId: 'devKubeConfigFileSecret',
                    serverUrl: 'https://192.168.1.40:6443',
                    ]) { 
                        sh '''
                            sleep 5
                            kubectl get nodes
                            kubectl get pods -n jenkins-agent
                            kubectl get services -n jenkins-agent
                            echo "congratulations you was deploy success"
                        '''
                        }
                }
        }
    }
}
